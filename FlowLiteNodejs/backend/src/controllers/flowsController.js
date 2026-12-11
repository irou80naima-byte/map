import Flows from '../models/flows.js';
import Groups from '../models/groups.js';
import { nanoid } from 'nanoid';

export const getFlows = async (req, res) => {
  try {
    const flows = await Flows.findAll({ where: { ownerId: req.user.id } });
    return res.status(200).json(flows);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Flow reads remain public for the existing public-share view; mutations and lists require a session.
export const getFlowById = async (req, res) => {
  try {
    const flow = await Flows.findByPk(req.params.id);
    if (!flow) return res.status(404).json({ message: 'Flow not found' });
    return res.status(200).json(flow);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const createFlow = async (req, res) => {
  try {
    const groupId = req.body?.group || null;
    if (groupId) {
      const group = await Groups.findOne({ where: { id: groupId, ownerId: req.user.id } });
      if (!group) return res.status(400).json({ message: 'The selected group is not available.' });
    }
    const flow = await Flows.create({
      id: nanoid(12),
      name: typeof req.body?.name === 'string' ? req.body.name.slice(0, 200) : 'Flow',
      group: groupId,
      nodes: Array.isArray(req.body?.nodes) ? req.body.nodes : [],
      edges: Array.isArray(req.body?.edges) ? req.body.edges : [],
      ownerId: req.user.id,
    });
    return res.status(201).json(flow);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const updateFlow = async (req, res) => {
  try {
    const flow = await Flows.findOne({ where: { id: req.params.id, ownerId: req.user.id } });
    if (!flow) return res.status(404).json({ message: 'Flow not found' });

    const changes = {};
    for (const field of ['name', 'group', 'nodes', 'edges']) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) changes[field] = req.body[field];
    }
    if (Object.prototype.hasOwnProperty.call(changes, 'group') && changes.group) {
      const group = await Groups.findOne({ where: { id: changes.group, ownerId: req.user.id } });
      if (!group) return res.status(400).json({ message: 'The selected group is not available.' });
    }
    await flow.update(changes);
    return res.status(200).json(flow);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const deleteFlow = async (req, res) => {
  try {
    const flow = await Flows.findOne({ where: { id: req.params.id, ownerId: req.user.id } });
    if (!flow) return res.status(404).json({ message: 'Flow not found' });
    await flow.destroy();
    return res.status(204).end();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
