.class Lnova/sami/app/MainActivity$1;
.super Landroidx/webkit/ServiceWorkerClientCompat;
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

    .line 108
    iput-object p1, p0, Lnova/sami/app/MainActivity$1;->this$0:Lnova/sami/app/MainHostBase;

    invoke-direct {p0}, Landroidx/webkit/ServiceWorkerClientCompat;-><init>()V

    return-void
.end method


# virtual methods
.method public shouldInterceptRequest(Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .locals 2

    iget-object v0, p0, Lnova/sami/app/MainActivity$1;->this$0:Lnova/sami/app/MainHostBase;

    invoke-interface {p1}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object v1

    invoke-static {v0, v1}, Lnova/sami/app/NovaUpdateHelper;->interceptAppRequest(Landroid/content/Context;Landroid/net/Uri;)Landroid/webkit/WebResourceResponse;

    move-result-object v0

    if-eqz v0, :cond_nova_ota_fallback

    return-object v0

    :cond_nova_ota_fallback
    .line 110
    iget-object v0, p0, Lnova/sami/app/MainActivity$1;->this$0:Lnova/sami/app/MainHostBase;

    invoke-static {v0}, Lnova/sami/app/MainHostBase;->-$$Nest$fgetassetLoader(Lnova/sami/app/MainHostBase;)Landroidx/webkit/WebViewAssetLoader;

    move-result-object v0

    invoke-interface {p1}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroidx/webkit/WebViewAssetLoader;->shouldInterceptRequest(Landroid/net/Uri;)Landroid/webkit/WebResourceResponse;

    move-result-object p1

    return-object p1
.end method
