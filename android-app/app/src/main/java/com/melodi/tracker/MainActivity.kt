package com.melodi.tracker

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ContentValues
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.util.Base64
import android.widget.Toast
import java.io.File
import org.json.JSONObject
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var showWelcomeOnResume = false
    private var isVoiceInputActive = false
    private var speechRecognizer: SpeechRecognizer? = null
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var pendingCameraUri: Uri? = null

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { _ ->
        // Permission result handled gracefully
    }

    private val audioPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            startDirectSpeechRecognizer()
        } else {
            isVoiceInputActive = false
            webView.evaluateJavascript(
                "window.__melodiVoiceResult && window.__melodiVoiceResult('');",
                null
            )
        }
    }

    private val voiceInputLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        isVoiceInputActive = false
        showWelcomeOnResume = false
        val spokenText = if (result.resultCode == Activity.RESULT_OK) {
            result.data
                ?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
                ?.firstOrNull()
                ?.trim()
                ?: ""
        } else {
            ""
        }
        val safeJsString = JSONObject.quote(spokenText)
        webView.evaluateJavascript(
            "window.__melodiVoiceResult && window.__melodiVoiceResult($safeJsString);",
            null
        )
    }

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = filePathCallback ?: return@registerForActivityResult
        filePathCallback = null
        val cameraUri = pendingCameraUri
        pendingCameraUri = null

        val uris = if (result.resultCode == Activity.RESULT_OK) {
            if (cameraUri != null && (result.data == null || result.data?.data == null)) {
                arrayOf(cameraUri)
            } else {
                WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data)
            }
        } else {
            null
        }
        callback.onReceiveValue(uris)
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.allowFileAccess = true
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.mediaPlaybackRequiresUserGesture = false

            CookieManager.getInstance().setAcceptCookie(true)
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

            addJavascriptInterface(MelodiAndroidBridge(), "MelodiAndroid")

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    val host = request?.url?.host ?: return false
                    if (host == "melodi.jodyys.web.id" || host.endsWith("supabase.co")) {
                        return false
                    }
                    startActivity(Intent(Intent.ACTION_VIEW, request.url))
                    return true
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onPermissionRequest(request: android.webkit.PermissionRequest?) {
                    runOnUiThread {
                        if (ContextCompat.checkSelfPermission(
                                this@MainActivity,
                                Manifest.permission.RECORD_AUDIO
                            ) == PackageManager.PERMISSION_GRANTED
                        ) {
                            request?.grant(request.resources)
                        } else {
                            notificationPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                            request?.grant(request.resources)
                        }
                    }
                }

                override fun onShowFileChooser(
                    webView: WebView?,
                    filePathCallback: ValueCallback<Array<Uri>>?,
                    fileChooserParams: FileChooserParams?
                ): Boolean {
                    this@MainActivity.filePathCallback?.onReceiveValue(null)
                    this@MainActivity.filePathCallback = filePathCallback
                    pendingCameraUri = null

                    if (fileChooserParams?.isCaptureEnabled == true) {
                        try {
                            val photoFile = File.createTempFile("melodi_scan_", ".jpg", cacheDir)
                            val uri = FileProvider.getUriForFile(
                                this@MainActivity,
                                "${packageName}.fileprovider",
                                photoFile
                            )
                            val cameraIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                                putExtra(MediaStore.EXTRA_OUTPUT, uri)
                                addFlags(
                                    Intent.FLAG_GRANT_WRITE_URI_PERMISSION or
                                        Intent.FLAG_GRANT_READ_URI_PERMISSION
                                )
                            }
                            if (cameraIntent.resolveActivity(packageManager) != null) {
                                pendingCameraUri = uri
                                fileChooserLauncher.launch(cameraIntent)
                                return true
                            }
                        } catch (_: Exception) {
                            pendingCameraUri = null
                        }
                    }

                    val intent = fileChooserParams?.createIntent() ?: return false
                    return try {
                        fileChooserLauncher.launch(intent)
                        true
                    } catch (_: Exception) {
                        this@MainActivity.filePathCallback = null
                        false
                    }
                }
            }
        }

        setContentView(webView)
        if (savedInstanceState == null) {
            val targetPath = intent?.getStringExtra("target_path") ?: "/"
            webView.loadUrl("$BASE_URL$targetPath")
        }
    }

    override fun onStop() {
        super.onStop()
        // Returning from the launcher starts with the three welcome slides.
        showWelcomeOnResume = filePathCallback == null && !isVoiceInputActive
    }

    override fun onResume() {
        super.onResume()
        if (showWelcomeOnResume && filePathCallback == null && !isVoiceInputActive && this::webView.isInitialized) {
            showWelcomeOnResume = false
            webView.loadUrl("$BASE_URL/")
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val targetPath = intent.getStringExtra("target_path")
        showWelcomeOnResume = false
        if (this::webView.isInitialized) {
            webView.loadUrl("$BASE_URL${targetPath ?: "/"}")
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (this::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            @Suppress("DEPRECATION")
            super.onBackPressed()
        }
    }

    private fun startDirectSpeechRecognizer() {
        try {
            speechRecognizer?.destroy()
            speechRecognizer = null

            if (!SpeechRecognizer.isRecognitionAvailable(this)) {
                isVoiceInputActive = true
                showWelcomeOnResume = false
                val fallbackIntent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, "id-ID")
                    putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                }
                voiceInputLauncher.launch(fallbackIntent)
                return
            }

            isVoiceInputActive = true
            val recognizer = SpeechRecognizer.createSpeechRecognizer(this)
            speechRecognizer = recognizer

            recognizer.setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}

                override fun onPartialResults(partialResults: Bundle?) {
                    val text = partialResults
                        ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        ?.firstOrNull()
                        ?.trim()
                        ?: return
                    if (text.isNotEmpty()) {
                        val safeJs = JSONObject.quote(text)
                        webView.evaluateJavascript(
                            "window.__melodiVoicePartial && window.__melodiVoicePartial($safeJs);",
                            null
                        )
                    }
                }

                override fun onResults(results: Bundle?) {
                    isVoiceInputActive = false
                    val text = results
                        ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        ?.firstOrNull()
                        ?.trim()
                        ?: ""
                    val safeJs = JSONObject.quote(text)
                    webView.evaluateJavascript(
                        "window.__melodiVoiceResult && window.__melodiVoiceResult($safeJs);",
                        null
                    )
                }

                override fun onError(error: Int) {
                    isVoiceInputActive = false
                    webView.evaluateJavascript(
                        "window.__melodiVoiceResult && window.__melodiVoiceResult('');",
                        null
                    )
                }

                override fun onEvent(eventType: Int, params: Bundle?) {}
            })

            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "id-ID")
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, packageName)
            }
            recognizer.startListening(intent)
        } catch (_: Exception) {
            isVoiceInputActive = false
            webView.evaluateJavascript(
                "window.__melodiVoiceResult && window.__melodiVoiceResult('');",
                null
            )
        }
    }

    override fun onDestroy() {
        speechRecognizer?.destroy()
        speechRecognizer = null
        super.onDestroy()
    }

    inner class MelodiAndroidBridge {
        @JavascriptInterface
        fun updateTodayWidget(amountFormatted: String, subtitle: String, badge: String) {
            updateWidgetFull(amountFormatted, subtitle, badge, "Rp0", "Rp0")
        }

        @JavascriptInterface
        fun updateWidgetFull(
            amountFormatted: String,
            subtitle: String,
            badge: String,
            @Suppress("UNUSED_PARAMETER") monthExpense: String,
            @Suppress("UNUSED_PARAMETER") monthNet: String
        ) {
            val prefs = getSharedPreferences(MelodiWidgetProvider.PREFS_NAME, MODE_PRIVATE)
            prefs.edit()
                .putString(MelodiWidgetProvider.KEY_AMOUNT, amountFormatted)
                .putString(MelodiWidgetProvider.KEY_SUBTITLE, subtitle)
                .putString(MelodiWidgetProvider.KEY_BADGE, badge)
                .apply()
            runOnUiThread {
                MelodiWidgetProvider.updateAllWidgets(applicationContext)
            }
        }

        @JavascriptInterface
        fun setWidgetPhoto(base64DataUrl: String) {
            try {
                val cleanBase64 = base64DataUrl.substringAfter(",", base64DataUrl)
                val bytes = Base64.decode(cleanBase64, Base64.DEFAULT)
                val outFile = File(filesDir, MelodiWidgetProvider.PHOTO_FILENAME)
                outFile.writeBytes(bytes)
                runOnUiThread {
                    MelodiWidgetProvider.updateAllWidgets(applicationContext)
                }
            } catch (_: Exception) {
                // Ignore invalid image payloads
            }
        }

        @JavascriptInterface
        fun setWidgetPhotos(jsonArrayStr: String) {
            try {
                val arr = org.json.JSONArray(jsonArrayStr)
                val count = minOf(arr.length(), MelodiWidgetProvider.MAX_PHOTO_SLOTS)
                for (i in 0 until MelodiWidgetProvider.MAX_PHOTO_SLOTS) {
                    val slotFile = File(filesDir, "${MelodiWidgetProvider.PHOTO_SLOT_PREFIX}$i.jpg")
                    if (i < count) {
                        val raw = arr.optString(i, "")
                        val cleanBase64 = raw.substringAfter(",", raw)
                        val bytes = Base64.decode(cleanBase64, Base64.DEFAULT)
                        slotFile.writeBytes(bytes)
                    } else if (slotFile.exists()) {
                        slotFile.delete()
                    }
                }
                val legacyFile = File(filesDir, MelodiWidgetProvider.PHOTO_FILENAME)
                if (legacyFile.exists()) legacyFile.delete()
                runOnUiThread {
                    MelodiWidgetProvider.updateAllWidgets(applicationContext)
                }
            } catch (_: Exception) {
                // Ignore invalid photo array payloads
            }
        }

        @JavascriptInterface
        fun clearWidgetPhoto() {
            try {
                val outFile = File(filesDir, MelodiWidgetProvider.PHOTO_FILENAME)
                if (outFile.exists()) outFile.delete()
                for (i in 0 until MelodiWidgetProvider.MAX_PHOTO_SLOTS) {
                    val slotFile = File(filesDir, "${MelodiWidgetProvider.PHOTO_SLOT_PREFIX}$i.jpg")
                    if (slotFile.exists()) slotFile.delete()
                }
                val renderedDir = File(filesDir, MelodiWidgetProvider.RENDERED_DIR_NAME)
                if (renderedDir.exists()) renderedDir.deleteRecursively()
                runOnUiThread {
                    MelodiWidgetProvider.updateAllWidgets(applicationContext)
                }
            } catch (_: Exception) {
                // Ignore file deletion errors
            }
        }

        @JavascriptInterface
        fun saveBase64File(fileName: String, mimeType: String, base64Data: String): Boolean {
            return try {
                val safeName = fileName
                    .replace(Regex("[^a-zA-Z0-9._-]"), "_")
                    .trim('.')
                    .ifBlank { "Melodi-report.pdf" }
                val cleanBase64 = base64Data.substringAfter(",", base64Data)
                val bytes = Base64.decode(cleanBase64, Base64.DEFAULT)

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val values = ContentValues().apply {
                        put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                        put(MediaStore.Downloads.MIME_TYPE, mimeType)
                        put(MediaStore.Downloads.IS_PENDING, 1)
                    }
                    val resolver = applicationContext.contentResolver
                    val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                        ?: return false
                    resolver.openOutputStream(uri)?.use { out ->
                        out.write(bytes)
                    }
                    values.clear()
                    values.put(MediaStore.Downloads.IS_PENDING, 0)
                    resolver.update(uri, values, null, null)
                } else {
                    val dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: filesDir
                    val outFile = File(dir, safeName)
                    outFile.writeBytes(bytes)
                }

                runOnUiThread {
                    Toast.makeText(
                        applicationContext,
                        "Tersimpan di Downloads: $safeName",
                        Toast.LENGTH_LONG
                    ).show()
                }
                true
            } catch (_: Exception) {
                runOnUiThread {
                    Toast.makeText(
                        applicationContext,
                        "Gagal menyimpan file ke HP",
                        Toast.LENGTH_SHORT
                    ).show()
                }
                false
            }
        }

        @JavascriptInterface
        fun setDailyReminder(enabled: Boolean, hour: Int, minute: Int): Boolean {
            return try {
                if (enabled && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    val granted = ContextCompat.checkSelfPermission(
                        this@MainActivity,
                        Manifest.permission.POST_NOTIFICATIONS
                    ) == PackageManager.PERMISSION_GRANTED
                    if (!granted) {
                        runOnUiThread {
                            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                        }
                    }
                }
                DailyReminderReceiver.schedule(applicationContext, enabled, hour, minute)
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun scheduleNoteReminder(
            alarmId: Int,
            title: String,
            body: String,
            triggerAtMillis: Long
        ): Boolean = scheduleNoteAlarm(alarmId, title, body, triggerAtMillis, false)

        @JavascriptInterface
        fun scheduleDailyNoteReminder(
            alarmId: Int, title: String, body: String, triggerAtMillis: Long
        ): Boolean = scheduleNoteAlarm(alarmId, title, body, triggerAtMillis, true)

        private fun scheduleNoteAlarm(
            alarmId: Int, title: String, body: String, triggerAtMillis: Long, repeatDaily: Boolean
        ): Boolean {
            return try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    val granted = ContextCompat.checkSelfPermission(
                        this@MainActivity,
                        Manifest.permission.POST_NOTIFICATIONS
                    ) == PackageManager.PERMISSION_GRANTED
                    if (!granted) {
                        runOnUiThread {
                            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                        }
                    }
                }
                NoteReminderReceiver.schedule(
                    applicationContext,
                    alarmId,
                    title,
                    body,
                    triggerAtMillis,
                    repeatDaily
                )
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun cancelNoteReminder(alarmId: Int) {
            try {
                NoteReminderReceiver.cancel(applicationContext, alarmId)
            } catch (_: Exception) {
                // Ignore cancel errors
            }
        }

        @JavascriptInterface
        fun startVoiceInput(): Boolean {
            return try {
                runOnUiThread {
                    if (ContextCompat.checkSelfPermission(
                            this@MainActivity,
                            Manifest.permission.RECORD_AUDIO
                        ) != PackageManager.PERMISSION_GRANTED
                    ) {
                        isVoiceInputActive = true
                        showWelcomeOnResume = false
                        audioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                    } else {
                        startDirectSpeechRecognizer()
                    }
                }
                true
            } catch (_: Exception) {
                isVoiceInputActive = false
                false
            }
        }

        @JavascriptInterface
        fun authenticateBiometric() {
            runOnUiThread {
                try {
                    val biometricManager = BiometricManager.from(this@MainActivity)
                    val authenticators =
                        BiometricManager.Authenticators.BIOMETRIC_WEAK or
                            BiometricManager.Authenticators.DEVICE_CREDENTIAL
                    if (biometricManager.canAuthenticate(authenticators) != BiometricManager.BIOMETRIC_SUCCESS) {
                        return@runOnUiThread
                    }
                    val executor = ContextCompat.getMainExecutor(this@MainActivity)
                    val prompt = BiometricPrompt(
                        this@MainActivity,
                        executor,
                        object : BiometricPrompt.AuthenticationCallback() {
                            override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                                super.onAuthenticationSucceeded(result)
                                webView.evaluateJavascript(
                                    "window.__melodiBiometricResult && window.__melodiBiometricResult(true);",
                                    null
                                )
                            }
                        }
                    )
                    val info = BiometricPrompt.PromptInfo.Builder()
                        .setTitle("Buka Kunci Melodi")
                        .setSubtitle("Gunakan sidik jari atau kunci layar HP")
                        .setAllowedAuthenticators(authenticators)
                        .build()
                    prompt.authenticate(info)
                } catch (_: Exception) {
                    // Fallback to 4-digit PIN inside web UI
                }
            }
        }
    }

    companion object {
        private const val BASE_URL = "https://melodi.jodyys.web.id"
    }
}
