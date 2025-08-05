import { useState, useEffect, useCallback, useRef } from 'react';
import { apiService, socketService } from '../services/api';

export const useScan = () => {
  const [scans, setScans] = useState([]);
  const [activeScan, setActiveScan] = useState(null);
  const [scanResults, setScanResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const scanStatusUnsubscribe = useRef(null);

  // Subscribe to real-time scan updates
  useEffect(() => {
    const unsubscribe = socketService.onScanStatus((data) => {
      console.log('Scan status update:', data);
      
      // Update active scan if it matches
      if (activeScan && activeScan.scan_id === data.scan_id) {
        setActiveScan(prev => ({
          ...prev,
          status: data.status,
          progress: data.progress,
          message: data.message
        }));
        
        // If scan completed, store results
        if (data.status === 'completed' && data.results) {
          setScanResults(data.results);
        }
      }
      
      // Update scans list
      setScans(prev => prev.map(scan => 
        scan.scan_id === data.scan_id 
          ? { ...scan, status: data.status, progress: data.progress }
          : scan
      ));
    });

    scanStatusUnsubscribe.current = unsubscribe;

    return () => {
      if (scanStatusUnsubscribe.current) {
        scanStatusUnsubscribe.current();
      }
    };
  }, [activeScan]);

  const startScan = useCallback(async (config) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.startScan(config);
      const scanId = response.data.scan_id;
      
      // Create initial scan object
      const newScan = {
        scan_id: scanId,
        status: 'starting',
        progress: 0,
        config,
        start_time: new Date().toISOString(),
        message: 'Initializing scan...'
      };
      
      setActiveScan(newScan);
      setScans(prev => [newScan, ...prev]);
      
      return scanId;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const stopScan = useCallback(async (scanId) => {
    try {
      setLoading(true);
      setError(null);
      
      await apiService.stopScan(scanId);
      
      // Update scan status locally
      setScans(prev => prev.map(scan => 
        scan.scan_id === scanId 
          ? { ...scan, status: 'stopped' }
          : scan
      ));
      
      if (activeScan && activeScan.scan_id === scanId) {
        setActiveScan(prev => ({ ...prev, status: 'stopped' }));
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [activeScan]);

  const getScanResults = useCallback(async (scanId) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getScanResults(scanId);
      setScanResults(response.data);
      
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadScans = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.listScans();
      setScans(response.data.scans || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const getScanStatus = useCallback(async (scanId) => {
    try {
      const response = await apiService.getScanStatus(scanId);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearResults = useCallback(() => {
    setScanResults(null);
  }, []);

  const setActiveScans = useCallback((scan) => {
    setActiveScan(scan);
  }, []);

  return {
    scans,
    activeScan,
    scanResults,
    loading,
    error,
    startScan,
    stopScan,
    getScanResults,
    loadScans,
    getScanStatus,
    clearError,
    clearResults,
    setActiveScans,
  };
};

export default useScan;