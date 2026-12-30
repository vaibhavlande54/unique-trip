package com.uniquetrip.mobile;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Collections;

public final class MainActivity extends Activity {
 private static final int SAVE=20;
 private static final String HOST="appassets.androidplatform.net";
 private static final String BASE="https://"+HOST+"/assets/";
 private WebView web;
 private byte[] pending;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);web=new WebView(this);setContentView(web);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setAllowFileAccessFromFileURLs(false);s.setAllowUniversalAccessFromFileURLs(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setJavaScriptCanOpenWindowsAutomatically(false);WebView.setWebContentsDebuggingEnabled(false);
  web.addJavascriptInterface(new Bridge(),"UniqueTripAndroid");
  web.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){return local(r.getUrl())&&"GET".equals(r.getMethod())?asset(r.getUrl()):denied();}
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();if(!r.isForMainFrame())return true;
    if(local(u)&&"/assets/index.html".equals(u.getPath()))return false;
    if(r.hasGesture()&&"https".equals(u.getScheme())&&"github.com".equals(u.getHost())&&"/vaibhavlande54/unique-trip".equals(u.getPath())&&u.getPort()==-1&&u.getUserInfo()==null){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException e){toast("Browser unavailable.");}}
    return true;}
  });web.setWebChromeClient(new WebChromeClient()); web.loadUrl(BASE+"index.html");
 }
 private static boolean local(Uri u){return "https".equals(u.getScheme())&&HOST.equals(u.getHost())&&u.getPort()==-1&&u.getUserInfo()==null;}
 private WebResourceResponse asset(Uri u){
  String p=u.getPath();if(p==null||!p.startsWith("/assets/"))return denied();String n=p.substring(8);
  if(!n.matches("(index\\.html|style\\.css|app\\.mjs|engine\\.mjs|catalog\\.mjs|NOTICE\\.txt)"))return denied();
  String mime=n.endsWith(".html")?"text/html":n.endsWith(".css")?"text/css":n.endsWith(".mjs")?"application/javascript":"text/plain";
  HashMap<String,String> h=new HashMap<>();h.put("X-Content-Type-Options","nosniff");h.put("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'none'");
  try{return new WebResourceResponse(mime,"UTF-8",200,"OK",h,getAssets().open("web/"+n));}catch(IOException e){return denied();}
 }
 private WebResourceResponse denied(){return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream("Unavailable".getBytes(StandardCharsets.UTF_8)));}
 private void toast(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_SHORT).show());}
 private synchronized byte[] take(){byte[] b=pending;pending=null;return b;}
 public final class Bridge{
  @JavascriptInterface public void saveText(String name,String text){
   if(!"UniqueTrip-Plan.txt".equals(name)||text==null||text.length()>200000)return;
   synchronized(MainActivity.this){if(pending!=null)return;pending=text.getBytes(StandardCharsets.UTF_8);}
   runOnUiThread(()->{try{Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain").putExtra(Intent.EXTRA_TITLE,name).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);startActivityForResult(i,SAVE);}catch(ActivityNotFoundException e){take();toast("No file save provider.");}});
  }
 }
 @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);if(req!=SAVE)return;final byte[] b=take();final Uri u=data==null?null:data.getData();if(b==null||u==null||result!=RESULT_OK)return;new Thread(()->{try(OutputStream o=getContentResolver().openOutputStream(u,"w")){if(o==null)throw new IOException();o.write(b);toast("Trip plan saved.");}catch(IOException|SecurityException e){toast("Could not save plan.");}}).start();}
 @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else new AlertDialog.Builder(this).setMessage("Close UniqueTrip? Your saved plan stays on this device.").setNegativeButton("Stay",null).setPositiveButton("Close",(d,w)->finish()).show();}
 @Override protected void onDestroy(){take();if(web!=null){web.removeJavascriptInterface("UniqueTripAndroid");web.destroy();}super.onDestroy();}
}
