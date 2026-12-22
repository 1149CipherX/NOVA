.class Lnova/sami/app/MainActivity$2;
.super Landroid/webkit/WebViewClient;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lnova/sami/app/MainHostBase;->onCreate(Landroid/os/Bundle;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lnova/sami/app/MainHostBase;


# direct methods
.method constructor <init>(Lnova/sami/app/MainHostBase;)V
    .locals 0

    .line 158
    iput-object p1, p0, Lnova/sami/app/MainActivity$2;->this$0:Lnova/sami/app/MainHostBase;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public onPageFinished(Landroid/webkit/WebView;Ljava/lang/String;)V
    .locals 1

    .line 169
    invoke-super {p0, p1, p2}, Landroid/webkit/WebViewClient;->onPageFinished(Landroid/webkit/WebView;Ljava/lang/String;)V

    .line 170
    const-string p2, "(()=>{if(window.Android){if(!window.androidBiometric)window.androidBiometric={isBiometricAvailable:()=>!!Android.isBiometricAvailable(),authenticateBiometric:()=>new Promise(resolve=>{window.__novaBioResolve=resolve;Android.startBiometric()})};window.__novaSyncAndroidTheme&&window.__novaSyncAndroidTheme()}})()"

    const/4 v0, 0x0

    invoke-virtual {p1, p2, v0}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    .line 171
    iget-object p1, p0, Lnova/sami/app/MainActivity$2;->this$0:Lnova/sami/app/MainHostBase;

    const/4 p2, 0x1

    invoke-static {p1, p2}, Lnova/sami/app/MainHostBase;->-$$Nest$fputwebPageReady(Lnova/sami/app/MainHostBase;Z)V

    .line 172
    iget-object p1, p0, Lnova/sami/app/MainActivity$2;->this$0:Lnova/sami/app/MainHostBase;

    invoke-static {p1}, Lnova/sami/app/MainHostBase;->-$$Nest$mdispatchPendingMediaNotificationAction(Lnova/sami/app/MainHostBase;)V

    return-void
.end method

.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .locals 2

    iget-object v0, p0, Lnova/sami/app/MainActivity$2;->this$0:Lnova/sami/app/MainHostBase;

    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object v1

    invoke-static {v0, v1}, Lnova/sami/app/NovaUpdateHelper;->interceptAppRequest(Landroid/content/Context;Landroid/net/Uri;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    if-eqz v0, :cond_nova_ota_fallback

    return-object v0

    :cond_nova_ota_fallback
    .line 160
    iget-object p1, p0, Lnova/sami/app/MainActivity$2;->this$0:Lnova/sami/app/MainHostBase;

    invoke-static {p1}, Lnova/sami/app/MainHostBase;->-$$Nest$fgetassetLoader(Lnova/sami/app/MainHostBase;)Landroidx/webkit/WebViewAssetLoader;

    move-result-object p1

    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p2

    invoke-virtual {p1, p2}, Landroidx/webkit/WebViewAssetLoader;->shouldInterceptRequest(Landroid/net/Uri;)Landroid/webkit/WebResourceResponse;

    move-result-object p1

    return-object p1
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .locals 2

    .line 163
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    .line 164
    invoke-virtual {p1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p2

    const-string v0, "https://appassets.androidplatform.net"

    invoke-virtual {p2, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p2

    if-eqz p2, :cond_0

    const/4 p1, 0x0

    return p1

    .line 165
    :cond_0
    :try_start_0
    iget-object p2, p0, Lnova/sami/app/MainActivity$2;->this$0:Lnova/sami/app/MainHostBase;

    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    invoke-direct {v0, v1, p1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    invoke-virtual {p2, v0}, Lnova/sami/app/MainHostBase;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    const/4 p1, 0x1

    return p1
.end method
