package com.mysurveybook;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ActivityEventListener;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;

public class FilePickerModule extends ReactContextBaseJavaModule implements ActivityEventListener {
    private static final int PICK_FILE_REQUEST_CODE = 1001;
    private static final String TAG = "FilePickerModule";
    private Promise mPickerPromise;

    public FilePickerModule(ReactApplicationContext reactContext) {
        super(reactContext);
        reactContext.addActivityEventListener(this);
    }

    @NonNull
    @Override
    public String getName() {
        return "FilePicker";
    }

    @ReactMethod
    public void pickFile(Promise promise) {
        Activity currentActivity = getCurrentActivity();

        if (currentActivity == null) {
            promise.reject("E_ACTIVITY_DOES_NOT_EXIST", "Activity doesn't exist");
            return;
        }

        mPickerPromise = promise;

        try {
            Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("*/*");
            String[] mimeTypes = {
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/vnd.ms-excel",
                "text/csv",
                "text/comma-separated-values"
            };
            intent.putExtra(Intent.EXTRA_MIME_TYPES, mimeTypes);

            currentActivity.startActivityForResult(intent, PICK_FILE_REQUEST_CODE);
        } catch (Exception e) {
            mPickerPromise.reject("E_FAILED_TO_SHOW_PICKER", e);
            mPickerPromise = null;
        }
    }

    @Override
    public void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
        if (requestCode == PICK_FILE_REQUEST_CODE) {
            if (mPickerPromise != null) {
                if (resultCode == Activity.RESULT_CANCELED) {
                    mPickerPromise.reject("E_PICKER_CANCELLED", "User cancelled file picker");
                } else if (resultCode == Activity.RESULT_OK) {
                    Uri uri = data.getData();
                    if (uri == null) {
                        mPickerPromise.reject("E_NO_FILE_SELECTED", "No file was selected");
                    } else {
                        try {
                            String fileName = uri.getLastPathSegment();
                            if (fileName == null) {
                                fileName = "unknown";
                            }

                            WritableMap response = Arguments.createMap();
                            response.putString("uri", uri.toString());
                            response.putString("name", fileName);
                            response.putString("type", getReactApplicationContext().getContentResolver().getType(uri));

                            mPickerPromise.resolve(response);
                        } catch (Exception e) {
                            mPickerPromise.reject("E_FAILED_TO_READ_FILE", e);
                        }
                    }
                }
                mPickerPromise = null;
            }
        }
    }

    @Override
    public void onNewIntent(Intent intent) {
        // Not used
    }
}
