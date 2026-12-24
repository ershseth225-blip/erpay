
import Attendance from "../models/Attendance.js";

// Get all attendance records
export const getAttendance = async (req, res) => {
  try {
    const records = await Attendance.find().sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create attendance record
export const createAttendance = async (req, res) => {
  try {
    const {
      employeeId,
      employeeName,
      department,
      date,
      checkIn,
      checkOut,
      status,
    } = req.body;

    if (!employeeId || !employeeName || !date) {
      return res.status(400).json({
        success: false,
        message: "Employee ID, employee name and date are required",
      });
    }

    const record = await Attendance.create({
      employeeId,
      employeeName,
      department,
      date,
      checkIn,
      checkOut,
      status,
    });

    res.status(201).json({
      success: true,
      message: "Attendance recorded successfully",
      data: record,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Attendance already exists for this employee on this date",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update attendance record
export const updateAttendance = async (req, res) => {
  try {
    const record = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      data: record,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete attendance record
export const deleteAttendance = async (req, res) => {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
