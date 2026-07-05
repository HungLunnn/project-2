import { useEffect, useState } from "react";
import { ref, onValue, set } from "firebase/database";
import { db } from "../firebase/firebaseConfig";

export default function useFirebaseSensors() {
  const [moisture, setMoisture] = useState(0);
  const [pumpOn, setPumpOn] = useState(false);
  const [threshold, setThreshold] = useState(0);
  const [isAuto, setIsAuto] = useState(true);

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
    setThreshold,
    updatePumpStatus,
    updateThreshold,
    updateAutoMode,
  };
}
