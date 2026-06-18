import Class from "../models/class.model.js";

// Get all classes with trainer details
export const getAllClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('trainerId', 'fullName specialization')
      .sort({ dayOfWeek: 1, startTime: 1 });
    res.json(classes);
  } catch (error) {
    console.error('❌ Error fetching classes:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single class
export const getClassById = async (req, res) => {
  try {
    const classItem = await Class.findById(req.params.id).populate('trainerId', 'fullName');
    if (!classItem) return res.status(404).json({ message: 'Class not found' });
    res.json(classItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add new class
export const addClass = async (req, res) => {
  try {
    const { name, trainerId, dayOfWeek, startTime, duration, capacity, description } = req.body;

    if (!name || !trainerId || !dayOfWeek || !startTime || !duration || !capacity) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    const newClass = new Class({
      name,
      trainerId,
      dayOfWeek,
      startTime,
      duration,
      capacity,
      description,
    });

    await newClass.save();
    
    const populatedClass = await Class.findById(newClass._id).populate('trainerId', 'fullName specialization');
    
    res.status(201).json({ message: 'Class added successfully', class: populatedClass });
  } catch (error) {
    console.error('❌ Error adding class:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update class
export const updateClass = async (req, res) => {
  try {
    const { name, trainerId, dayOfWeek, startTime, duration, capacity, description } = req.body;
    
    const updatedClass = await Class.findByIdAndUpdate(
      req.params.id,
      { name, trainerId, dayOfWeek, startTime, duration, capacity, description },
      { new: true, runValidators: true }
    ).populate('trainerId', 'fullName specialization');

    if (!updatedClass) return res.status(404).json({ message: 'Class not found' });

    res.json({ message: 'Class updated successfully', class: updatedClass });
  } catch (error) {
    console.error('❌ Error updating class:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete class
export const deleteClass = async (req, res) => {
  try {
    const deletedClass = await Class.findByIdAndDelete(req.params.id);
    if (!deletedClass) return res.status(404).json({ message: 'Class not found' });
    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};