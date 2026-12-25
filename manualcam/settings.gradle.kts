pluginManagement {
    repositories {
        google()
        // Plugin Portal proxies Maven Central and is not rate-limited here,
        // unlike repo1.maven.org which answers 429 under parallel fetches.
        maven { url = uri("https://plugins.gradle.org/m2") }
        maven { url = uri("https://repo1.maven.org/maven2") }
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        maven { url = uri("https://plugins.gradle.org/m2") }
        maven { url = uri("https://repo1.maven.org/maven2") }
    }
}
rootProject.name = "ManualCam"
include(":app")
