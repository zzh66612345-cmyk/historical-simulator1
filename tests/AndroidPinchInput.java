import android.os.SystemClock;
import android.view.InputDevice;
import android.view.MotionEvent;

import java.lang.reflect.Method;

/** Shell-only instrument for feeding a real two-finger gesture into the test emulator. */
public final class AndroidPinchInput {
    public static void main(String[] args) throws Exception {
        float x = Float.parseFloat(args[0]), y = Float.parseFloat(args[1]);
        float near = Float.parseFloat(args[2]), far = Float.parseFloat(args[3]);
        Class<?> service = Class.forName("android.hardware.input.InputManagerGlobal");
        Object manager = service.getMethod("getInstance").invoke(null);
        Method inject = service.getMethod("injectInputEvent", android.view.InputEvent.class, int.class);

        long down = SystemClock.uptimeMillis();
        send(manager, inject, down, MotionEvent.ACTION_DOWN, x, y, near, 1);
        send(manager, inject, down, MotionEvent.ACTION_POINTER_DOWN | (1 << MotionEvent.ACTION_POINTER_INDEX_SHIFT), x, y, near, 2);
        for (int step = 1; step <= 15; step++) {
            SystemClock.sleep(32);
            send(manager, inject, down, MotionEvent.ACTION_MOVE, x, y, near + (far - near) * step / 15, 2);
        }
        send(manager, inject, down, MotionEvent.ACTION_POINTER_UP | (1 << MotionEvent.ACTION_POINTER_INDEX_SHIFT), x, y, far, 2);
        send(manager, inject, down, MotionEvent.ACTION_UP, x, y, far, 1);
    }

    private static void send(Object manager, Method inject, long down, int action,
                             float x, float y, float spread, int count) throws Exception {
        MotionEvent.PointerProperties[] properties = new MotionEvent.PointerProperties[count];
        MotionEvent.PointerCoords[] coords = new MotionEvent.PointerCoords[count];
        for (int i = 0; i < count; i++) {
            properties[i] = new MotionEvent.PointerProperties();
            properties[i].id = i;
            properties[i].toolType = MotionEvent.TOOL_TYPE_FINGER;
            coords[i] = new MotionEvent.PointerCoords();
            coords[i].x = x + (i == 0 ? -spread : spread);
            coords[i].y = y;
            coords[i].pressure = coords[i].size = 1;
        }
        MotionEvent event = MotionEvent.obtain(down, SystemClock.uptimeMillis(), action, count, properties, coords,
                0, 0, 1, 1, 0, 0, InputDevice.SOURCE_TOUCHSCREEN, 0);
        try {
            // Confirm that Android accepted each event without waiting for the renderer to paint it.
            final int waitForResult = 1;
            if (!Boolean.TRUE.equals(inject.invoke(manager, event, waitForResult))) {
                throw new IllegalStateException("Android rejected gesture action " + action);
            }
        } finally {
            event.recycle();
        }
    }
}
