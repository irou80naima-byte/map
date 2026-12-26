import { useEffect, useState, useCallback } from "react";
import { useEdgesState, useNodesState, addEdge} from "@xyflow/react";
import { apiGetFlow, apiUpdateFlow } from "../services/flowService";
import { nanoid } from "nanoid";
import useDebounce from "./useDebounce";
import { DEFAULT_UPLOAD_IMAGE_URL } from "../components/nodes/wireframes/uploadImageConfig";

const useFlow = (flowId) => {
  const [flow, setFlow] = useState(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    const fetchFlow = async () => {
      try {
        const flowData = await apiGetFlow(flowId);
        if (!flowData) {
          setFlow(undefined);
          return;
        }
        setFlow({ id: flowData.id, name: flowData.name, group: flowData.group, updatedAt: flowData.updatedAt });
        const restoredNodes = (flowData.nodes || []).map((node) => {
          if (node.type === 'countdownTimer') {
            const width = node.style?.width ?? node.width ?? 440;
            const height = node.style?.height ?? node.height ?? 520;
            return { ...node, style: { ...node.style, width, height } };
          }
          if (node.type === 'uploadImage') {
            const width = node.style?.width ?? node.width ?? node.measured?.width ?? 360;
            const height = node.style?.height ?? node.height ?? node.measured?.height ?? 430;
            return { ...node, style: { ...node.style, width, height } };
          }
          return node;
        });
        setNodes(restoredNodes);
        setEdges(flowData.edges || []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFlow();
  }, [flowId]);

  const onConnect = useCallback(
    (params) => setEdges((edgesValue) => addEdge({ ...params, type: 'custom', animated: true, data: { color: 'gray', strokeWidth: 1 } }, edgesValue)),
    [setEdges],
  );

  const addNode = (type, position, data = {}) => {
    const id = nanoid(8);
    const defaultLabel = type === 'uploadImage' ? 'Upload Image' : type.charAt(0).toUpperCase() + type.slice(1);
    const initialData = { label: defaultLabel, color: 'gray', ...(type === 'uploadImage' ? { url: DEFAULT_UPLOAD_IMAGE_URL } : {}), ...data };
    const dimensions = type === 'uploadImage'
      ? { style: { width: 360, height: 430 } }
      : type === 'countdownTimer'
        ? { style: { width: 440, height: 520 } }
        : {};
    const newNode = { id, type, position: { x: position.x, y: position.y }, ...dimensions, data: initialData };
    setNodes((previousNodes) => {
      const updatedNodes = [...previousNodes, newNode];
      updateStorage({ nodes: updatedNodes });
      return updatedNodes;
    });
  };

  const changeName = (updatedName) => setFlow((previousFlow) => ({ ...previousFlow, name: updatedName }));

  const updateNode = (nodeId, data) => {
    setNodes((previousNodes) => previousNodes.map((node) => node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node));
  };

  const updateEdge = (edgeId, data) => {
    setEdges((previousEdges) => previousEdges.map((edge) => edge.id === edgeId ? { ...edge, ...data } : edge));
  };

  const updateDataEdge = (edgeId, data) => {
    setEdges((previousEdges) => previousEdges.map((edge) => edge.id === edgeId ? { ...edge, data: { ...edge.data, ...data } } : edge));
  };

  const updateStorage = () => {
    setLoading(true);
    try {
      const flowData = { name: flow.name, nodes, edges, updatedAt: Date.now() };
      apiUpdateFlow(flowId, flowData);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const debounceUpdate = useDebounce(updateStorage, 400);
  useEffect(() => {
    debounceUpdate();
  }, [nodes, edges, flow]);

  return { flow, nodes, edges, onNodesChange, onEdgesChange, changeName, onConnect, addNode, updateNode, updateEdge, updateDataEdge, loading, error };
};

export default useFlow;
