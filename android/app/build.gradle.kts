plugins {
    id("com.android.application")
}

android {
    namespace = "app.prototype.gustiesaferides"
    compileSdk {
        version = release(37) { minorApiLevel = 2 }
    }

    defaultConfig {
        applicationId = "app.prototype.gustiesaferides"
        minSdk = 30
        targetSdk = 37
        versionCode = 1
        versionName = "0.1-prototype"
    }

    // The web prototype in ../../web is the app's UI. One copy, two shells.
    sourceSets {
        getByName("main") {
            assets.directories.add("../../web")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
