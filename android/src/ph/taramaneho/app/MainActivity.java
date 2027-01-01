package ph.taramaneho.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;

/**
 * Shows TaraManeho full screen.
 * With internet: opens the live site, so a push to GitHub updates the app. No reinstall.
 * Without internet: uses the copy saved by the site, or the copy packed inside this APK.
 * Both use the same address, so progress is always kept.
 */
public class MainActivity extends Activity {
  static final String HOME = "https://dalelantowork.github.io/TaraManeho/";
  static final int PICK = 1, SAVE = 2;
  WebView web;
  TextToSpeech tts;
  volatile boolean packed = false, voiceReady = false;
  ValueCallback<Uri[]> picked;
  String toSave;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    web = new WebView(this);
    int hour = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY);
    boolean day = hour >= 6 && hour < 18;
    paint(day ? 0xFFF3F6F4 : 0xFF15252D, day);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    web.addJavascriptInterface(new Bridge(), "TaraApp");
    web.setWebViewClient(new Client());
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picked != null) picked.onReceiveValue(null);
        picked = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        try { startActivityForResult(i, PICK); } catch (Exception e) { picked = null; return false; }
        return true;
      }
    });
    tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
      @Override public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS || tts == null) return;
        if (tts.setLanguage(new Locale("en", "PH")) < 0) tts.setLanguage(Locale.US);
        voiceReady = true;
      }
    });
    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
      @Override public void onStart(String id) {}
      @Override public void onDone(String id) { voice(id, true); }
      @Override public void onError(String id) { voice(id, false); }
    });
    if (state != null && web.restoreState(state) != null) return;
    new Thread(new Runnable() {
      @Override public void run() {
        packed = !siteIsUp();
        runOnUiThread(new Runnable() { @Override public void run() { if (!isFinishing()) web.loadUrl(HOME); } });
      }
    }).start();
  }

  /** Status bar, navigation bar and page background follow the app's day or night colors. */
  @SuppressWarnings("deprecation")
  void paint(int color, boolean light) {
    web.setBackgroundColor(color);
    getWindow().setStatusBarColor(color);
    boolean navIcons = android.os.Build.VERSION.SDK_INT >= 26;
    getWindow().setNavigationBarColor(light && !navIcons ? 0xFF17323D : color);
    getWindow().getDecorView().setSystemUiVisibility(light ? 0x2000 | (navIcons ? 0x10 : 0) : 0);
  }

  static boolean siteIsUp() {
    HttpURLConnection c = null;
    try {
      c = (HttpURLConnection) new URL(HOME + "js/version.js").openConnection();
      c.setConnectTimeout(3000);
      c.setReadTimeout(3000);
      c.setUseCaches(false);
      return c.getResponseCode() == 200;
    } catch (Exception e) {
      return false;
    } finally {
      if (c != null) c.disconnect();
    }
  }

  static String type(String path) {
    if (path.endsWith(".html")) return "text/html";
    if (path.endsWith(".js")) return "text/javascript";
    if (path.endsWith(".css")) return "text/css";
    if (path.endsWith(".png")) return "image/png";
    if (path.endsWith(".woff2")) return "font/woff2";
    if (path.endsWith(".webmanifest")) return "application/manifest+json";
    return "application/octet-stream";
  }

  class Client extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      String url = r.getUrl().toString();
      if (!packed || !url.startsWith(HOME) || !"GET".equals(r.getMethod())) return null;
      String path = r.getUrl().getPath().substring("/TaraManeho/".length());
      if (path.isEmpty()) path = "index.html";
      try {
        InputStream in = getAssets().open("www/" + path);
        String t = type(path);
        return new WebResourceResponse(t, t.startsWith("text") || t.endsWith("json") ? "UTF-8" : null, in);
      } catch (IOException e) {
        return null;
      }
    }
    @SuppressWarnings("deprecation")
    @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
      if (url.startsWith(HOME)) return false;
      if (url.startsWith("https://") || url.startsWith("http://")) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { /* no browser */ }
      }
      return true;
    }
  }

  void voice(final String id, final boolean ok) {
    runOnUiThread(new Runnable() {
      @Override public void run() { if (web != null && id.matches("\\d+")) web.evaluateJavascript("window.taraVoice&&taraVoice('" + id + "'," + ok + ")", null); }
    });
  }

  class Bridge {
    @JavascriptInterface public void speak(String text, String id) {
      if (!voiceReady || tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) voice(id, false);
    }
    @JavascriptInterface public void bars(final String color, final boolean light) {
      if (!color.matches("#[0-9A-Fa-f]{6}")) return;
      runOnUiThread(new Runnable() { @Override public void run() { if (web != null) paint(android.graphics.Color.parseColor(color), light); } });
    }
    @JavascriptInterface public void hush() { if (voiceReady) tts.stop(); }
    @JavascriptInterface public void save(final String name, final String text) {
      runOnUiThread(new Runnable() {
        @Override public void run() {
          toSave = text;
          Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
          i.addCategory(Intent.CATEGORY_OPENABLE);
          i.setType("application/json");
          i.putExtra(Intent.EXTRA_TITLE, name);
          try { startActivityForResult(i, SAVE); } catch (Exception e) { toSave = null; }
        }
      });
    }
  }

  @Override protected void onActivityResult(int code, int result, Intent data) {
    Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
    if (code == PICK && picked != null) {
      picked.onReceiveValue(uri == null ? null : new Uri[] { uri });
      picked = null;
    }
    if (code == SAVE && toSave != null) {
      if (uri != null) {
        try {
          OutputStream out = getContentResolver().openOutputStream(uri);
          out.write(toSave.getBytes("UTF-8"));
          out.close();
          android.widget.Toast.makeText(this, "Progress saved", android.widget.Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
          android.widget.Toast.makeText(this, "Could not save. Choose another folder.", android.widget.Toast.LENGTH_LONG).show();
        }
      }
      toSave = null;
    }
  }

  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
  @Override protected void onPause() { super.onPause(); if (voiceReady) tts.stop(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() {
    if (tts != null) { tts.shutdown(); tts = null; }
    web.destroy(); web = null;
    super.onDestroy();
  }
}
