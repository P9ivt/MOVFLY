package com.movfly.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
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
}
