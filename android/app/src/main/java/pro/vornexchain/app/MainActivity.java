package pro.vornexchain.app;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.view.View;
import android.view.Window;
import android.view.animation.AlphaAnimation;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

/**
 * VornexChain Android app (user-facing).
 *
 * A lightweight, secure WebView shell around https://www.vornexchain.pro that keeps users
 * signed in, supports document uploads for KYC, file downloads, external chat links
 * (WhatsApp / Telegram / Zangi) and gracefully handles offline states. The admin panel
 * is intentionally blocked in the mobile app.
 */
public class MainActivity extends Activity {

    private static final String HOME_URL = "https://www.vornexchain.pro/";
    private static final String ALLOWED_HOST = "vornexchain.pro";
    private static final String APP_UA_SUFFIX = " VornexChainAndroid/1.0";

    private static final int REQ_FILE_CHOOSER = 1001;
    private static final int REQ_WRITE_PERMISSION = 1002;

    private WebView webView;
    private ProgressBar progressBar;
    private View splashView;
    private View errorView;
    private TextView errorMessage;

    private ValueCallback<Uri[]> filePathCallback;
    private String pendingDownloadUrl;
    private String pendingDownloadMime;
    private String pendingDownloadDisposition;
    private String failedUrl;
    private long splashShownAt;
    private boolean splashHidden;
    private long lastBackPress;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        configureWindow();
        setContentView(R.layout.activity_main);

        webView = findViewById(R.id.webview);
        progressBar = findViewById(R.id.progress);
        splashView = findViewById(R.id.splash);
        errorView = findViewById(R.id.error_view);
        errorMessage = findViewById(R.id.error_message);
        splashShownAt = System.currentTimeMillis();

        setupWebView();

        Button retry = findViewById(R.id.retry_button);
        retry.setOnClickListener(v -> {
            errorView.setVisibility(View.GONE);
            if (!isOnline()) {
                showError();
                return;
            }
            webView.setVisibility(View.VISIBLE);
            webView.loadUrl(failedUrl != null ? failedUrl : HOME_URL);
        });

        if (isOnline()) {
            webView.loadUrl(HOME_URL);
        } else {
            failedUrl = HOME_URL;
            showError();
        }
    }

    private void configureWindow() {
        Window window = getWindow();
        int bg = Color.parseColor("#0a0a14");
        window.setStatusBarColor(bg);
        window.setNavigationBarColor(bg);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.setNavigationBarContrastEnforced(false);
        }
    }

    private void setupWebView() {
        webView.setBackgroundColor(Color.parseColor("#0a0a14"));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setUserAgentString(settings.getUserAgentString() + APP_UA_SUFFIX);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        }

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleUrl(request.getUrl());
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                progressBar.setVisibility(View.VISIBLE);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                progressBar.setVisibility(View.GONE);
                hideSplash();
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    failedUrl = request.getUrl() != null ? request.getUrl().toString() : HOME_URL;
                    showError();
                }
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // Recover gracefully instead of crashing the app if the renderer is killed.
                if (view != null) {
                    if (view.getParent() instanceof android.view.ViewGroup) {
                        ((android.view.ViewGroup) view.getParent()).removeView(view);
                    }
                    view.destroy();
                }
                webView = null;
                recreate();
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                progressBar.setProgress(newProgress);
                if (newProgress >= 100) {
                    progressBar.setVisibility(View.GONE);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    Intent intent = params.createIntent();
                    if (intent == null) {
                        intent = new Intent(Intent.ACTION_GET_CONTENT);
                        intent.addCategory(Intent.CATEGORY_OPENABLE);
                        intent.setType("*/*");
                    }
                    startActivityForResult(
                            Intent.createChooser(intent, getString(R.string.choose_file)),
                            REQ_FILE_CHOOSER);
                    return true;
                } catch (ActivityNotFoundException e) {
                    filePathCallback = null;
                    Toast.makeText(MainActivity.this, R.string.no_file_picker, Toast.LENGTH_SHORT).show();
                    return false;
                }
            }
        });

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition,
                                        String mimeType, long contentLength) {
                if (url == null || url.isEmpty()) {
                    return;
                }
                if (!url.startsWith("http://") && !url.startsWith("https://")) {
                    openExternal(Uri.parse(url));
                    return;
                }
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q
                        && checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE)
                        != PackageManager.PERMISSION_GRANTED) {
                    pendingDownloadUrl = url;
                    pendingDownloadMime = mimeType;
                    pendingDownloadDisposition = contentDisposition;
                    requestPermissions(
                            new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE},
                            REQ_WRITE_PERMISSION);
                    return;
                }
                startDownload(url, userAgent, contentDisposition, mimeType);
            }
        });
    }

    /** Routes in-app URLs, opens external links in the browser and blocks the admin area. */
    private boolean handleUrl(Uri uri) {
        if (uri == null) {
            return false;
        }
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
        if ("http".equals(scheme) || "https".equals(scheme)) {
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
            boolean isOwnHost = host.equals(ALLOWED_HOST) || host.equals("www." + ALLOWED_HOST);
            if (isOwnHost) {
                String path = uri.getPath() == null ? "/" : uri.getPath();
                // User-end app only: the admin panel is not available inside the mobile app.
                if (path.equals("/admin") || path.startsWith("/admin/")) {
                    webView.loadUrl(HOME_URL);
                    return true;
                }
                return false;
            }
            openExternal(uri);
            return true;
        }
        if ("whatsapp".equals(scheme) || "tg".equals(scheme) || "telegram".equals(scheme)
                || "mailto".equals(scheme) || "tel".equals(scheme) || "sms".equals(scheme)
                || "market".equals(scheme) || "intent".equals(scheme)) {
            openExternal(uri);
            return true;
        }
        return false;
    }

    private void openExternal(Uri uri) {
        try {
            Intent intent;
            if ("intent".equalsIgnoreCase(uri.getScheme())) {
                intent = Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME);
            } else {
                intent = new Intent(Intent.ACTION_VIEW, uri);
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, R.string.no_app_to_open, Toast.LENGTH_SHORT).show();
        }
    }

    private void startDownload(String url, String userAgent, String contentDisposition, String mimeType) {
        try {
            String fileName = URLUtil.guessFileName(url, contentDisposition, mimeType);
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
            String cookies = CookieManager.getInstance().getCookie(url);
            if (cookies != null && !cookies.isEmpty()) {
                request.addRequestHeader("Cookie", cookies);
            }
            if (userAgent != null && !userAgent.isEmpty()) {
                request.addRequestHeader("User-Agent", userAgent);
            }
            if (mimeType != null && !mimeType.isEmpty()) {
                request.setMimeType(mimeType);
            }
            request.setTitle(fileName);
            request.setDescription(getString(R.string.downloading));
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);

            DownloadManager manager = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            if (manager != null) {
                manager.enqueue(request);
                Toast.makeText(this, getString(R.string.downloading) + " " + fileName, Toast.LENGTH_SHORT).show();
            } else {
                openExternal(Uri.parse(url));
            }
        } catch (Exception e) {
            openExternal(Uri.parse(url));
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_WRITE_PERMISSION) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED
                    && pendingDownloadUrl != null) {
                startDownload(pendingDownloadUrl, null, pendingDownloadDisposition, pendingDownloadMime);
            } else {
                Toast.makeText(this, R.string.download_permission_needed, Toast.LENGTH_SHORT).show();
            }
            pendingDownloadUrl = null;
            pendingDownloadMime = null;
            pendingDownloadDisposition = null;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE_CHOOSER) {
            if (filePathCallback == null) {
                super.onActivityResult(requestCode, resultCode, data);
                return;
            }
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int count = data.getClipData().getItemCount();
                    results = new Uri[count];
                    for (int i = 0; i < count; i++) {
                        results[i] = data.getClipData().getItemAt(i).getUri();
                    }
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    private boolean isOnline() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) {
            return true;
        }
        Network network = cm.getActiveNetwork();
        if (network == null) {
            return false;
        }
        NetworkCapabilities caps = cm.getNetworkCapabilities(network);
        return caps != null && (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                || caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED));
    }

    private void showError() {
        hideSplash();
        progressBar.setVisibility(View.GONE);
        if (errorMessage != null) {
            errorMessage.setText(isOnline() ? R.string.error_message : R.string.error_message_offline);
        }
        errorView.setVisibility(View.VISIBLE);
    }

    private void hideSplash() {
        if (splashHidden || splashView == null) {
            return;
        }
        long elapsed = System.currentTimeMillis() - splashShownAt;
        if (elapsed < 450) {
            splashView.postDelayed(this::hideSplash, 450 - elapsed);
            return;
        }
        splashHidden = true;
        AlphaAnimation fade = new AlphaAnimation(1f, 0f);
        fade.setDuration(220);
        fade.setFillAfter(true);
        splashView.startAnimation(fade);
        splashView.postDelayed(() -> splashView.setVisibility(View.GONE), 230);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack() && errorView.getVisibility() != View.VISIBLE) {
            webView.goBack();
            return;
        }
        long now = System.currentTimeMillis();
        if (now - lastBackPress < 2000) {
            super.onBackPressed();
        } else {
            lastBackPress = now;
            Toast.makeText(this, R.string.press_back_again, Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) {
            webView.onPause();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
