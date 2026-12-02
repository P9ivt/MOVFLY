package com.movfly.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import java.io.File;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ExternalPlayer")
public class ExternalPlayer extends Plugin {
    @PluginMethod
    public void open(PluginCall call) {
        String url = call.getString("url");
        String pkg = call.getString("pkg");
        if (url == null) { call.reject("url required"); return; }
        Intent i = new Intent(Intent.ACTION_VIEW);
        i.setDataAndType(Uri.parse(url), "video/*");
        i.putExtra("title", "MOVFLY");
        try {
            if (pkg != null) i.setPackage(pkg);
            getActivity().startActivity(i);
            call.resolve();
        } catch (ActivityNotFoundException e) {
            try {
                i.setPackage(null);
                getActivity().startActivity(Intent.createChooser(i, "MOVFLY"));
                call.resolve();
            } catch (Exception x) {
                call.reject("no_player");
            }
        }
    }

    @PluginMethod
    public void exo(PluginCall call) {
        String url = call.getString("url");
        if (url == null) { call.reject("url required"); return; }
        Intent i = new Intent(getContext(), PlayerActivity.class);
        i.putExtra("url", url);
        JSObject h = call.getObject("headers");
        if (h != null) i.putExtra("headers", h.toString());
        getActivity().startActivity(i);
        call.resolve();
    }

    private static Process proc;

    @PluginMethod
    public void torrentStart(PluginCall call) {
        try {
            if (proc != null) {
                try { proc.exitValue(); proc = null; }
                catch (IllegalThreadStateException alive) { call.resolve(); return; }
            }
            File bin = new File(getContext().getApplicationInfo().nativeLibraryDir, "libtorrserver.so");
            if (!bin.exists()) { call.reject("no_engine"); return; }
            File dir = new File(getContext().getFilesDir(), "torrserver");
            dir.mkdirs();
            ProcessBuilder pb = new ProcessBuilder(bin.getAbsolutePath(), "-p", "8090", "-d", dir.getAbsolutePath());
            pb.directory(dir);
            pb.environment().put("HOME", dir.getAbsolutePath());
            pb.redirectErrorStream(true);
            pb.redirectOutput(new File(dir, "log.txt"));
            proc = pb.start();
            try {
                Thread.sleep(800);
                proc.exitValue();   // returns only if the process already exited
                proc = null;
                call.reject("crashed");
                return;
            } catch (IllegalThreadStateException running) {
                // still running: good
            } catch (InterruptedException ignored) {}
            call.resolve();
        } catch (Exception e) {
            call.reject("start_failed");
        }
    }

    @PluginMethod
    public void torrentInfo(PluginCall call) {
        JSObject r = new JSObject();
        File bin = new File(getContext().getApplicationInfo().nativeLibraryDir, "libtorrserver.so");
        r.put("exists", bin.exists());
        r.put("abi", android.os.Build.SUPPORTED_ABIS[0]);
        String s = "";
        try {
            File f = new File(new File(getContext().getFilesDir(), "torrserver"), "log.txt");
            if (f.exists()) {
                java.io.FileInputStream in = new java.io.FileInputStream(f);
                long n = f.length();
                in.skip(Math.max(0, n - 300));
                byte[] b = new byte[(int) Math.min(300, n)];
                int k = in.read(b);
                in.close();
                s = new String(b, 0, Math.max(k, 0));
            }
        } catch (Exception ignored) {}
        r.put("log", s);
        call.resolve(r);
    }
}
