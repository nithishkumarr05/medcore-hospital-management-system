import { Patient } from '../models/Patient.js';
import { Appointment } from '../models/Appointment.js';
import { Admission } from '../models/Admission.js';
import { Bed } from '../models/Ward.js';
import { Emergency } from '../models/Emergency.js';
import { Invoice } from '../models/Invoice.js';
import { LabOrder } from '../models/LabTest.js';
import { Medicine } from '../models/Medicine.js';
import { User } from '../models/User.js';

export const getDashboardSummary = async (req, res) => {
  const hospital = req.hospitalId;
  const matchHospital = hospital ? { hospital: hospital } : {};

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const [
    totalPatients,
    todayAppointments,
    totalDoctors,
    admissionsActive,
    totalBeds,
    occupiedBeds,
    todayEmergencies,
    revenueData,
    pendingInvoices,
    labPending
  ] = await Promise.all([
    Patient.countDocuments(matchHospital),
    Appointment.countDocuments({
      ...matchHospital,
      appointmentDate: { $gte: todayStart, $lte: todayEnd }
    }),
    User.countDocuments({ ...matchHospital, role: 'DOCTOR' }),
    Admission.countDocuments({ ...matchHospital, status: 'ADMITTED' }),
    Bed.countDocuments(matchHospital),
    Bed.countDocuments({ ...matchHospital, status: 'OCCUPIED' }),
    Emergency.countDocuments({
      ...matchHospital,
      createdAt: { $gte: todayStart, $lte: todayEnd }
    }),
    Invoice.aggregate([
      { $match: { ...matchHospital, paymentStatus: { $in: ['PAID', 'PARTIALLY_PAID'] } } },
      { $group: { _id: null, totalRevenue: { $sum: '$paidAmount' } } }
    ]),
    Invoice.aggregate([
      { $match: { ...matchHospital, paymentStatus: { $in: ['UNPAID', 'PARTIALLY_PAID'] } } },
      { $group: { _id: null, totalPending: { $sum: '$balanceAmount' } } }
    ]),
    LabOrder.countDocuments({ ...matchHospital, overallStatus: { $in: ['ORDERED', 'COLLECTED', 'PROCESSING'] } })
  ]);

  const totalRevenue = revenueData[0]?.totalRevenue || 0;
  const totalPending = pendingInvoices[0]?.totalPending || 0;
  const bedOccupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  res.json({
    success: true,
    data: {
      totalPatients,
      todayAppointments,
      totalDoctors,
      admissionsActive,
      totalBeds,
      occupiedBeds,
      availableBeds: totalBeds - occupiedBeds,
      bedOccupancyRate,
      todayEmergencies,
      totalRevenue,
      totalPending,
      labPending
    }
  });
};

export const getDepartmentRevenue = async (req, res) => {
  const hospital = req.hospitalId;
  const matchHospital = hospital ? { hospital: hospital } : {};

  const departmentRevenue = await Invoice.aggregate([
    { $match: matchHospital },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.itemType',
        totalRevenue: { $sum: '$items.totalPrice' },
        itemCount: { $sum: '$items.quantity' }
      }
    },
    { $sort: { totalRevenue: -1 } }
  ]);

  res.json({ success: true, data: departmentRevenue });
};
