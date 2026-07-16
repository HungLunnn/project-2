import { useEffect, useState } from "react";
import { ref, onValue, set } from "firebase/database";
import { db } from "../firebase/firebaseConfig";

export default function useFirebaseSensors() {
  const [moisture, setMoisture] = useState(0);
  const [pumpOn, setPumpOn] = useState(false);
  const [threshold, setThreshold] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [deviceIsOnline, setDeviceIsOnline] = useState(false);
  const [heartbeatValue, setHeartbeatValue] = useState<number | null>(null);

  // Subscribe to soil moisture changes
  useEffect(() => {
    const moistureRef = ref(db, "sensor/soilMoisture");
    const unsubscribe = onValue(moistureRef, (snapshot) => {
      const value = snapshot.val();
      if (value !== null) {
        setMoisture(Number(value));
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to pump status changes
  useEffect(() => {
    const pumpRef = ref(db, "pump/status");
    const unsubscribe = onValue(pumpRef, (snapshot) => {
      const value = snapshot.val();
      if (value !== null) {
        setPumpOn(Boolean(value));
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to threshold changes
  useEffect(() => {
    const thresholdRef = ref(db, "settings/threshold");
    const unsubscribe = onValue(thresholdRef, (snapshot) => {
      const value = snapshot.val();
      if (value !== null) {
        setThreshold(Math.round(Number(value)));
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to auto/manual mode changes
  useEffect(() => {
    const autoRef = ref(db, "settings/isAuto");
    const unsubscribe = onValue(autoRef, (snapshot) => {
      const value = snapshot.val();
      if (value !== null) {
        setIsAuto(Boolean(value));
      }
    });
    return unsubscribe;
  }, []);

  // Listen to realtime heartbeat updates from device/lastSeen and mark the device online if the value keeps changing.
  useEffect(() => {
    const heartbeatRef = ref(db, "device/heartbeat");
    const unsubscribe = onValue(heartbeatRef, (snapshot) => {
      const value = snapshot.val();
      const parsedValue = typeof value === "number"
        ? value
        : typeof value === "string"
          ? Number(value)
          : NaN;

      if (!Number.isNaN(parsedValue)) {
        setHeartbeatValue(parsedValue);
        setDeviceIsOnline(true);
      } else {
        setHeartbeatValue(null);
        setDeviceIsOnline(false);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (heartbeatValue === null) {
      return;
    }

    let lastKnownValue = heartbeatValue;
    const intervalId = setInterval(() => {
      const currentValue = heartbeatValue;
      if (currentValue === null) {
        setDeviceIsOnline(false);
        return;
      }

      if (currentValue !== lastKnownValue) {
        lastKnownValue = currentValue;
        setDeviceIsOnline(true);
        return;
      }

      setDeviceIsOnline(false);
    }, 11000);

    return () => clearInterval(intervalId);
  }, [heartbeatValue]);

  // Function to update pump status in Firebase
  const updatePumpStatus = async (value: boolean) => {
    setPumpOn(value);
    await set(ref(db, "pump/status"), value);
  };

  // Function to update threshold in Firebase
  const updateThreshold = async (value: number) => {
    const rounded = Math.round(value);
    setThreshold(rounded);
    await set(ref(db, "settings/threshold"), rounded);
  };

  const updateAutoMode = async (value: boolean) => {
    setIsAuto(value);
    await set(ref(db, "settings/isAuto"), value);
  };

  return {
    moisture,
    pumpOn,
    threshold,
    isAuto,
    deviceIsOnline,
    setThreshold,
    updatePumpStatus,
    updateThreshold,
    updateAutoMode,
  };
}
