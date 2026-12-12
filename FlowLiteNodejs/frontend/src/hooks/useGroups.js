import { useState, useEffect } from 'react';
import { apiGetGroups, apiUpdateGroup, apiAddGroup, apiDeleteGroup } from '../services/groupService';

const useGroups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setGroups(await apiGetGroups());
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchGroups();
  }, []);

  const addGroup = async (name) => {
    try {
      const groupAdded = await apiAddGroup({ name, color: 'gray' });
      setGroups((previous) => [...previous, groupAdded]);
      return groupAdded;
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const changeColor = async (groupId, color) => {
    try {
      await apiUpdateGroup(groupId, { color });
      setGroups((previous) => previous.map((group) => group.id === groupId ? { ...group, color } : group));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const renameGroup = async (groupId, name) => {
    try {
      await apiUpdateGroup(groupId, { name });
      setGroups((previous) => previous.map((group) => group.id === groupId ? { ...group, name } : group));
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteGroup = async (groupId) => {
    try {
      await apiDeleteGroup(groupId);
      setGroups((previous) => previous.filter((group) => group.id !== groupId));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return { groups, addGroup, changeColor, renameGroup, deleteGroup, loading, error };
};

export default useGroups;
