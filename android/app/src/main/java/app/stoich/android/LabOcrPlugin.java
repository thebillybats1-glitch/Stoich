package app.stoich.android;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

/**
 * 100% offline on-device OCR plugin for Stoich Lab Reading Scanner using
 * bundled Google ML Kit Latin text recognition (no Play Services download).
 * Also provides native Android file sharing for CSV/Markdown lab exports.
 */
@CapacitorPlugin(
    name = "LabOcr",
    permissions = {
        @Permission(strings = { Manifest.permission.CAMERA }, alias = "camera")
    }
)
public class LabOcrPlugin extends Plugin {

    private TextRecognizer recognizer;

    private TextRecognizer getRecognizer() {
        if (recognizer == null) {
            recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
        }
        return recognizer;
    }

    @Override
    protected void handleOnDestroy() {
        if (recognizer != null) {
            recognizer.close();
            recognizer = null;
        }
        super.handleOnDestroy();
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("available", true);
        ret.put("engine", "mlkit-bundled-offline");
        call.resolve(ret);
    }

    @PluginMethod
    public void recognizeBase64(PluginCall call) {
        String rawB64 = call.getString("base64Image", "");
        if (rawB64 == null || rawB64.trim().isEmpty()) {
            call.reject("Missing base64Image payload");
            return;
        }
        int commaIdx = rawB64.indexOf(',');
        String cleanB64 = commaIdx >= 0 ? rawB64.substring(commaIdx + 1) : rawB64;

        try {
            byte[] decoded = Base64.decode(cleanB64, Base64.DEFAULT);
            Bitmap bitmap = BitmapFactory.decodeByteArray(decoded, 0, decoded.length);
            if (bitmap == null) {
                call.reject("Could not decode image bitmap");
                return;
            }

            JSObject roi = call.getObject("roi");
            Bitmap target = cropToRoi(bitmap, roi);
            runOcrOnBitmap(target, bitmap, call);
        } catch (Exception e) {
            call.reject("OCR decode failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void captureAndRecognize(PluginCall call) {
        if (getPermissionState("camera") != PermissionState.GRANTED) {
            requestPermissionForAlias("camera", call, "cameraPermissionCallback");
            return;
        }
        launchCameraIntent(call);
    }

    @PermissionCallback
    private void cameraPermissionCallback(PluginCall call) {
        if (getPermissionState("camera") == PermissionState.GRANTED) {
            launchCameraIntent(call);
        } else {
            call.reject("Camera permission denied");
        }
    }

    private void launchCameraIntent(PluginCall call) {
        Intent intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
        startActivityForResult(call, intent, "onCameraCaptured");
    }

    @ActivityCallback
    private void onCameraCaptured(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("Camera capture cancelled");
            return;
        }
        Bundle extras = result.getData().getExtras();
        Bitmap bitmap = extras != null ? (Bitmap) extras.get("data") : null;
        if (bitmap == null) {
            call.reject("No camera bitmap returned");
            return;
        }
        runOcrOnBitmap(bitmap, bitmap, call);
    }

    private Bitmap cropToRoi(Bitmap src, JSObject roi) {
        if (roi == null) return src;
        double rx = roi.optDouble("x", 0.0);
        double ry = roi.optDouble("y", 0.0);
        double rw = roi.optDouble("width", 1.0);
        double rh = roi.optDouble("height", 1.0);
        if (rw <= 0.05 || rh <= 0.05 || rw > 1.0 || rh > 1.0) return src;

        int x = Math.max(0, Math.min(src.getWidth() - 1, (int) Math.round(rx * src.getWidth())));
        int y = Math.max(0, Math.min(src.getHeight() - 1, (int) Math.round(ry * src.getHeight())));
        int w = Math.max(1, Math.min(src.getWidth() - x, (int) Math.round(rw * src.getWidth())));
        int h = Math.max(1, Math.min(src.getHeight() - y, (int) Math.round(rh * src.getHeight())));
        return Bitmap.createBitmap(src, x, y, w, h);
    }

    private void runOcrOnBitmap(Bitmap target, Bitmap original, PluginCall call) {
        InputImage image = InputImage.fromBitmap(target, 0);
        getRecognizer()
            .process(image)
            .addOnSuccessListener(visionText -> {
                JSObject ret = new JSObject();
                ret.put("rawText", visionText.getText());
                JSArray blocks = new JSArray();
                for (Text.TextBlock block : visionText.getTextBlocks()) {
                    blocks.put(block.getText());
                }
                ret.put("blocks", blocks);
                if (target != original) target.recycle();
                original.recycle();
                call.resolve(ret);
            })
            .addOnFailureListener(e -> {
                if (target != original) target.recycle();
                original.recycle();
                call.reject("Offline ML Kit OCR failed: " + e.getMessage());
            });
    }

    @PluginMethod
    public void shareTextFile(PluginCall call) {
        String filename = call.getString("filename", "stoich-readings.csv");
        String mimeType = call.getString("mimeType", "text/csv");
        String content = call.getString("content", "");
        if (filename == null || filename.trim().isEmpty()) {
            filename = "stoich-readings.csv";
        }
        String safeName = filename.replaceAll("[^A-Za-z0-9._-]", "_");

        try {
            File exportDir = new File(getContext().getCacheDir(), "exports");
            if (!exportDir.exists()) {
                exportDir.mkdirs();
            }
            File outFile = new File(exportDir, safeName);
            try (FileOutputStream fos = new FileOutputStream(outFile)) {
                fos.write(content.getBytes(StandardCharsets.UTF_8));
            }

            Uri uri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                outFile
            );

            Intent shareIntent = new Intent(Intent.ACTION_SEND);
            shareIntent.setType(mimeType);
            shareIntent.putExtra(Intent.EXTRA_STREAM, uri);
            shareIntent.putExtra(Intent.EXTRA_SUBJECT, safeName);
            shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

            Intent chooser = Intent.createChooser(shareIntent, "Export Stoich Lab Readings");
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(chooser);

            JSObject ret = new JSObject();
            ret.put("shared", true);
            ret.put("filename", safeName);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not share export file: " + e.getMessage());
        }
    }
}
