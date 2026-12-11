import Groups from '../models/groups.js';
import Flows from '../models/flows.js';
import { nanoid } from 'nanoid';

export const getGroups = async (req, res) => {
  try {
    const groups = await Groups.findAll({ where: { ownerId: req.user.id } });
    return res.status(200).json(groups);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const getGroupById = async (req, res) => {
  try {
    const group = await Groups.findOne({ where: { id: req.params.id, ownerId: req.user.id } });
    if (!group) return res.status(404).json({ message: 'Group not found' });
    return res.status(200).json(group);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const createGroup = async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name || name.length > 120) return res.status(400).json({ message: 'Enter a group name (up to 120 characters).' });
  try {
    const group = await Groups.create({ id: nanoid(12), name, color: 'gray', ownerId: req.user.id });
    return res.status(201).json(group);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const updateGroup = async (req, res) => {
  try {
    const group = await Groups.findOne({ where: { id: req.params.id, ownerId: req.user.id } });
    if (!group) return res.status(404).json({ message: 'Group not found' });
    const changes = {};
    if (typeof req.body?.name === 'string') changes.name = req.body.name.trim().slice(0, 120);
    if (typeof req.body?.color === 'string') changes.color = req.body.color.slice(0, 40);
    await group.update(changes);
    return res.status(200).json(group);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    const group = await Groups.findOne({ where: { id: req.params.id, ownerId: req.user.id } });
    if (!group) return res.status(404).json({ message: 'Group not found' });
    await Flows.update({ group: null }, { where: { group: group.id, ownerId: req.user.id } });
    await group.destroy();
    return res.status(204).end();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
