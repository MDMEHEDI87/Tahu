package com.example

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.graphics.Color as AndroidColor
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.ui.theme.DeepWood
import com.example.ui.theme.MyApplicationTheme

private const val LOCAL_ENTRY_URL = "file:///android_asset/web/index.html"
private const val DEEP_WOOD_HEX = "#1E130D"

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
      navigationBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
    )
    setContent {
      MyApplicationTheme {
        LetterWebShell(onExitApp = { finish() })
      }
    }
  }
}

private class RomanticShareBridge(private val context: Context) {
  private val mainHandler = Handler(Looper.getMainLooper())

  @JavascriptInterface
  fun shareMessage(message: String, title: String) {
    val cleanMessage = message.trim()
    if (cleanMessage.isEmpty()) return
    mainHandler.post {
      val sendIntent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_SUBJECT, title.trim())
        putExtra(Intent.EXTRA_TEXT, cleanMessage)
      }
      val chooser = Intent.createChooser(
        sendIntent,
        title.ifBlank { context.getString(R.string.app_name) },
      )
      chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      try {
        context.startActivity(chooser)
      } catch (_: ActivityNotFoundException) {
        // No app available to handle plain-text share intents on this device
      }
    }
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun LetterWebShell(onExitApp: () -> Unit) {
  val context = LocalContext.current
  val lifecycleOwner = LocalLifecycleOwner.current
  val density = LocalDensity.current
  val layoutDirection = LocalLayoutDirection.current
  val safeInsets = WindowInsets.safeDrawing

  val topInsetDp = with(density) { safeInsets.getTop(this).toDp().value }
  val bottomInsetDp = with(density) { safeInsets.getBottom(this).toDp().value }
  val leftInsetDp = with(density) { safeInsets.getLeft(this, layoutDirection).toDp().value }
  val rightInsetDp = with(density) { safeInsets.getRight(this, layoutDirection).toDp().value }

  var webViewRef by remember { mutableStateOf<WebView?>(null) }
  var pageReady by remember { mutableStateOf(false) }

  fun pushSafeInsets(view: WebView?) {
    if (view == null) return
    val js = "window.RomanticLetter && window.RomanticLetter.applySafeInsets && " +
      "window.RomanticLetter.applySafeInsets($topInsetDp, $bottomInsetDp, $leftInsetDp, $rightInsetDp);"
    view.evaluateJavascript(js, null)
  }

  LaunchedEffect(pageReady, topInsetDp, bottomInsetDp, leftInsetDp, rightInsetDp) {
    if (pageReady) {
      pushSafeInsets(webViewRef)
    }
  }

  BackHandler {
    val wv = webViewRef
    if (wv == null) {
      onExitApp()
      return@BackHandler
    }
    wv.evaluateJavascript(
      "(function(){ return Boolean(window.RomanticLetter && window.RomanticLetter.handleBack && window.RomanticLetter.handleBack()); })();",
    ) { result ->
      if (result != "true") {
        onExitApp()
      }
    }
  }

  DisposableEffect(lifecycleOwner, webViewRef) {
    val observer = LifecycleEventObserver { _, event ->
      when (event) {
        Lifecycle.Event.ON_PAUSE -> {
          webViewRef?.onPause()
          webViewRef?.pauseTimers()
        }
        Lifecycle.Event.ON_RESUME -> {
          webViewRef?.resumeTimers()
          webViewRef?.onResume()
        }
        else -> Unit
      }
    }
    lifecycleOwner.lifecycle.addObserver(observer)
    onDispose {
      lifecycleOwner.lifecycle.removeObserver(observer)
    }
  }

  Box(
    modifier = Modifier
      .fillMaxSize()
      .background(DeepWood)
      .testTag("letter_root_container"),
  ) {
    AndroidView(
      modifier = Modifier
        .fillMaxSize()
        .testTag("letter_webview"),
      factory = { ctx ->
        WebView(ctx).apply {
          layoutParams = ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT,
          )
          setBackgroundColor(AndroidColor.parseColor(DEEP_WOOD_HEX))
          overScrollMode = View.OVER_SCROLL_NEVER
          isVerticalScrollBarEnabled = false
          isHorizontalScrollBarEnabled = false

          settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = true
            allowContentAccess = false
            mediaPlaybackRequiresUserGesture = false
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            loadWithOverviewMode = true
            useWideViewPort = true
            textZoom = 100
          }

          addJavascriptInterface(RomanticShareBridge(ctx), "AndroidBridge")

          webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
              view: WebView?,
              request: WebResourceRequest?,
            ): Boolean {
              val url = request?.url?.toString() ?: return false
              return !url.startsWith("file:///android_asset/")
            }

            override fun onPageFinished(view: WebView?, url: String?) {
              super.onPageFinished(view, url)
              pageReady = true
              pushSafeInsets(view)
            }
          }

          loadUrl(LOCAL_ENTRY_URL)
          webViewRef = this
        }
      },
      onRelease = { view ->
        view.stopLoading()
        view.removeJavascriptInterface("AndroidBridge")
        view.destroy()
        webViewRef = null
      },
    )
  }
}
