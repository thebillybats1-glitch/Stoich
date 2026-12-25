package app.stoich.android;

import android.graphics.Color;
import android.os.Bundle;
import android.view.Window;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(LabOcrPlugin.class);
        super.onCreate(savedInstanceState);
        Window window = getWindow();
        int bgColor = Color.parseColor("#0B0D10");
        window.setStatusBarColor(bgColor);
        window.setNavigationBarColor(bgColor);
    }
}
