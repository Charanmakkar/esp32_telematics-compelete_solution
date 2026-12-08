import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useTelemetry } from "../hooks/useTelemetry";
import { recordInteraction } from "../services/activity";

export { recordInteraction };

export function ActivityRecorder() {
  const { pathname } = useLocation();
  const { deviceId } = useTelemetry();
  const previous = useRef<{ pathname: string; deviceId: string } | null>(null);

  useEffect(() => {
    if (previous.current?.pathname !== pathname)
      void recordInteraction("page_view", { device_id: deviceId, page: pathname });
    if (previous.current?.deviceId && previous.current.deviceId !== deviceId)
      void recordInteraction("device_selected", { device_id: deviceId, page: pathname });
    previous.current = { pathname, deviceId };
  }, [deviceId, pathname]);
  return null;
}
