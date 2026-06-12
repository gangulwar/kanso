package com.kanso

import android.app.Application
import com.chuckerteam.chucker.api.ChuckerInterceptor
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.modules.network.OkHttpClientFactory
import com.facebook.react.modules.network.OkHttpClientProvider
import okhttp3.OkHttpClient

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    val chucker = ChuckerInterceptor.Builder(this).build()
    OkHttpClientProvider.setOkHttpClientFactory(
      object : OkHttpClientFactory {
        override fun createNewNetworkModuleClient(): OkHttpClient =
          OkHttpClientProvider.createClientBuilder(this@MainApplication)
            // Metro dev-server traffic (:8081) stays out of Chucker — API calls only
            .addInterceptor { chain ->
              if (chain.request().url.port == 8081) chain.proceed(chain.request())
              else chucker.intercept(chain)
            }
            .build()
      },
    )
    loadReactNative(this)
  }
}
