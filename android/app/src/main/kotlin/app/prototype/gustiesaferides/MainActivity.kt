package app.prototype.gustiesaferides

import android.Manifest
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.view.WindowInsets
import android.webkit.GeolocationPermissions
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.window.OnBackInvokedDispatcher
import java.io.ByteArrayInputStream
import java.io.IOException

/**
 * Shell for the Safe Rides web prototype.
 *
 * The bundled web files are served from https://appassets.androidplatform.net,
 * a secure origin, so the page's Geolocation API works and the geofence logic
 * stays identical to the browser version. WebView location requests are
 * mapped onto Android's runtime location permission.
 */
class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var pendingGeo: Pair<String, GeolocationPermissions.Callback>? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#111111"))
            addView(webView)
            // Edge-to-edge is enforced on new Android versions: keep content
            // clear of the status bar, navigation bar and camera cutout.
            setOnApplyWindowInsetsListener { view, insets ->
                val bars = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
                WindowInsets.CONSUMED
            }
        }
        setContentView(root)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // ride queue lives in localStorage
            setGeolocationEnabled(true)
            allowFileAccess = false
            allowContentAccess = false
        }
        webView.webViewClient = AssetClient()
        webView.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(
                origin: String,
                callback: GeolocationPermissions.Callback,
            ) {
                if (!origin.startsWith(APP_ORIGIN)) {
                    callback.invoke(origin, false, false)
                } else if (hasLocationPermission()) {
                    callback.invoke(origin, true, false)
                } else {
                    pendingGeo = origin to callback
                    requestPermissions(
                        arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION),
                        REQUEST_LOCATION,
                    )
                }
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT) {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        }

        if (savedInstanceState == null) {
            webView.loadUrl("$APP_ORIGIN/designs/city/rider.html?app=1")
        } else {
            webView.restoreState(savedInstanceState)
        }
    }

    @Deprecated("Used only below Android 13; newer versions use onBackInvokedDispatcher.")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != REQUEST_LOCATION) return
        val granted = grantResults.any { it == PackageManager.PERMISSION_GRANTED }
        pendingGeo?.let { (origin, callback) -> callback.invoke(origin, granted, false) }
        pendingGeo = null
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }

    private fun hasLocationPermission() =
        checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
            checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    /** Serves the bundled web assets; sends any other link to the browser. */
    private inner class AssetClient : WebViewClient() {
        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
            val url = request.url
            if (url.scheme != "https" || url.host != ASSET_HOST) return null  // map tiles etc.
            val path = url.path.orEmpty().trimStart('/').ifEmpty { "index.html" }
            if (path.split('/').any { it == ".." }) return notFound()
            return try {
                WebResourceResponse(mimeType(path), "utf-8", assets.open(path))
            } catch (_: IOException) {
                notFound()
            }
        }

        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            if (request.url.host == ASSET_HOST) return false
            try {
                startActivity(Intent(Intent.ACTION_VIEW, request.url))
            } catch (_: ActivityNotFoundException) {
                // No browser installed; ignore the tap.
            }
            return true
        }

        private fun notFound() =
            WebResourceResponse("text/plain", "utf-8", 404, "Not Found", emptyMap(), ByteArrayInputStream(ByteArray(0)))
    }

    private fun mimeType(path: String) = when (path.substringAfterLast('.', "").lowercase()) {
        "html" -> "text/html"
        "js" -> "text/javascript"
        "css" -> "text/css"
        "svg" -> "image/svg+xml"
        "png" -> "image/png"
        "json", "webmanifest" -> "application/manifest+json"
        else -> "application/octet-stream"
    }

    private companion object {
        const val ASSET_HOST = "appassets.androidplatform.net"
        const val APP_ORIGIN = "https://$ASSET_HOST"
        const val REQUEST_LOCATION = 1
    }
}
