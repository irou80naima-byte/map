import { useState, useEffect } from 'react';
import { apiAddFlow, apiDeleteFlow, apiGetFlows, apiUpdateFlow } from '../services/flowService';

const useFlows = () => {
  const [flows, setFlows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFlows = async () => {
      try {
        setFlows(await apiGetFlows());
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFlows();
  }, []);

  const addFlow = async () => {
    const number = flows.length + 1;
    const newFlow = { name: `Flow ${number}`, nodes: [], edges: [], group: null };
    try {
      const flowAdded = await apiAddFlow(newFlow);
      return { id: flowAdded.id };
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteFlow = async (flowId) => {
    try {
      await apiDeleteFlow(flowId);
      setFlows((previous) => previous.filter((flow) => flow.id !== flowId));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const updateFlow = async (flowId, data) => {
    setLoading(true);
    try {
      const flowData = { ...data, updatedAt: Date.now() };
      await apiUpdateFlow(flowId, flowData);
      setFlows((previous) => previous.map((flow) => flow.id === flowId ? { ...flow, ...data } : flow));
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const clearGroupInFlows = async (groupId) => {
    const affected = flows.filter((flow) => flow.group === groupId);
    setFlows((previous) => previous.map((flow) => flow.group === groupId ? { ...flow, group: null } : flow));
    try {
      await Promise.all(affected.map((flow) => apiUpdateFlow(flow.id, { group: null })));
    } catch (err) {
      setError(err);
    }
  };

  return { flows, addFlow, deleteFlow, updateFlow, clearGroupInFlows, loading, error };
};

export default useFlows;
