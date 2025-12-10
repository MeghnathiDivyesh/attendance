const Response = require('../utils/response');
const response = new Response.init();

const { catchBlock, totalWorkingHours, totalBreakHours, objectId } = require('../utils/utils.helper');

const yearModel = require('../models/years.model');
const monthModel = require('../models/months.model');
const holiDayModel = require('../models/holidays.model');
const attendanceModel = require('../models/daily.attendance.model');

const punchIn = async (req, res) => {
  try {
    const userId = req.user?._id;
    let today = new Date().toISOString().split('T')[0];

    let attendance = await attendanceModel.findOne({ userId, workDate: today });
    if (!attendance) {
      attendance = new attendanceModel({ userId, workDate: today, punchRecords: [] });
    }

    const lastPunchRecord = attendance.punchRecords.findIndex((r) => !r.punchOut);
    if (lastPunchRecord !== -1) {
      return response.sendFail(res, 'You need to punch out before punching in again');
    }

    attendance.punchRecords.push({ punchIn: new Date() });
    attendance.totalBreakHours = totalBreakHours(attendance.punchRecords);
    await attendance.save();

    return response.send(res, 'Punched in successfully');
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.punchIn = punchIn;

const punchOut = async (req, res) => {
  try {
    const userId = req.user?._id;
    let today = new Date().toISOString().split('T')[0];

    let attendance = await attendanceModel.findOne({ userId, workDate: today });

    if (!attendance) {
      return response.sendFail(res, 'No attendance record found for today');
    }

    let lastPunchRecord = attendance.punchRecords.findIndex((r) => !r.punchOut);
    if (lastPunchRecord === -1) {
      return response.sendFail(res, 'You need to punch in before punching out');
    }

    attendance.punchRecords[lastPunchRecord].punchOut = new Date();
    attendance.totalWorkingHours = totalWorkingHours(attendance.punchRecords);

    await attendance.save();

    return response.send(res, 'Punched out successfully');
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.punchOut = punchOut;

const getYear = async (req, res) => {
  try {
    const { page, pageRow, search } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    const query = {};
    if (search) {
      query.year = { $regex: search, $options: 'i' };
    }

    const year = await yearModel.find(query).skip(skip).sort({ _id: -1 }).limit(pageRow);
    const totalYear = await yearModel.countDocuments(query);

    const formattedYears = year.map((y) => ({
      value: y._id,
      label: y.year,
    }));

    return response.send(res, 'Years fetched successfully', {
      currentPage: Number(page),
      total: totalYear,
      totalPages: Math.ceil(totalYear / Number(pageRow)),
      pageSize: Number(pageRow),
      year: formattedYears,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getYear = getYear;

const getMonth = async (req, res) => {
  try {
    const { page = 1, pageRow = 10, search, year } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    if (!year) {
      return response.sendFail(res, 'Year ID is required');
    }

    const query = { year: objectId(year) };

    if (search) {
      query.month = { $regex: search, $options: 'i' };
    }

    const months = await monthModel.find(query).skip(skip).sort({ _id: -1 }).limit(Number(pageRow));
    const totalMonth = await monthModel.countDocuments(query);

    const formattedMonths = months.map((m) => ({
      value: m._id,
      label: m.month,
    }));

    return response.send(res, 'Months fetched successfully', {
      currentPage: Number(page),
      total: totalMonth,
      totalPages: Math.ceil(totalMonth / Number(pageRow)),
      pageSize: Number(pageRow),
      months: formattedMonths,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getMonth = getMonth;

const getMonthlyWorkSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const { year, month } = req.query;

    const checkedYear = await yearModel.findById(year);
    if (!checkedYear) {
      return response.sendFail(res, `Year not found`);
    }

    const checkedMonth = await monthModel.findById({ _id: month, year: checkedYear._id });
    if (!checkedMonth) {
      return response.sendFail(res, ` month not found for year '${checkedYear?.year}'`);
    }

    const monthIndex = new Date(`${checkedMonth?.month}, ${checkedYear?.year}`).getMonth();
    const startDate = new Date(Date.UTC(checkedYear?.year, monthIndex, 1, 0, 0, 0));
    const endDate = new Date(Date.UTC(checkedYear?.year, monthIndex + 1, 0, 23, 59, 59));

    const records = await attendanceModel.find({
      userId,
      workDate: { $gte: startDate, $lte: endDate },
    });

    if (!records.length) {
      return response.send(res, 'No attendance records found for this month', {
        month,
        workedHours: 0,
        targetHours: 0,
        remainingHours: 0,
        progress: '0%',
      });
    }
    let totalWorkedHours = 0;
    records.forEach((rec) => {
      const hours = parseFloat(rec.totalWorkingHours || 0);
      if (!isNaN(hours)) totalWorkedHours += hours;
    });

    let targetHours = 240;
    if (checkedMonth && checkedMonth.totalWorkingHours) {
      targetHours = parseFloat(checkedMonth.totalWorkingHours);
    }

    const remainingHours = Math.max(targetHours - totalWorkedHours, 0);
    const progress = targetHours > 0 ? ((totalWorkedHours / targetHours) * 100).toFixed(2) + '%' : '0%';

    return response.send(res, 'Monthly working summary fetched successfully', {
      year: checkedYear.year,
      month: checkedMonth.month,
      targetHours: targetHours,
      workedHours: totalWorkedHours,
      remainingHours: remainingHours,
      progress,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getMonthlyWorkSummary = getMonthlyWorkSummary;

const getDayWiseWorkSummary = async (req, res) => {
  try {
    const { year, month } = req.query;
    const userId = req.user._id;

    const checkedYear = await yearModel.findById(year);
    if (!checkedYear) {
      return response.sendFail(res, `Year not found`);
    }

    const checkedMonth = await monthModel.findOne({
      _id: objectId(month),
      year: checkedYear._id,
    });
    if (!checkedMonth) {
      return response.sendFail(res, `month not found for year '${checkedYear?.year}'`);
    }

    const monthIndex = new Date(`${checkedMonth?.month}, ${checkedYear?.year}`).getMonth();
    const startDate = new Date(Date.UTC(checkedYear?.year, monthIndex, 1, 0, 0, 0));
    const endDate = new Date(Date.UTC(checkedYear?.year, monthIndex + 1, 0, 23, 59, 59));

    const records = await attendanceModel.find({
      userId,
      workDate: { $gte: startDate, $lte: endDate },
    });

    const holidays = await holiDayModel.find({
      year: checkedYear._id,
      month: checkedMonth._id,
      date: { $gte: startDate, $lte: endDate },
    });

    const holidayDates = holidays.map((h) => h.date.toISOString().split('T')[0]);

    const recordMap = {};
    for (const rec of records) {
      const dateStr = rec.workDate.toISOString().split('T')[0];
      recordMap[dateStr] = parseFloat(rec.totalWorkingHours || 0);
    }

    const totalDays = new Date(checkedYear?.year, monthIndex + 1, 0).getDate();
    const hoursPerDay = Number(checkedMonth?.hoursPerDay || 8);

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayWise = [];
    for (let day = 1; day <= totalDays; day++) {
      const currentDate = new Date(Date.UTC(checkedYear?.year, monthIndex, day));
      const dateStr = currentDate.toISOString().split('T')[0];
      const workedHours = recordMap[dateStr] || 0;
      const dayName = dayNames[currentDate.getUTCDay()];

      const isSunday = currentDate.getUTCDay() === 0;
      const isSecondOrFourthSaturday =
        currentDate.getUTCDay() === 6 && (Math.ceil(day / 7) === 2 || Math.ceil(day / 7) === 4);
      const isHoliday = holidayDates.includes(dateStr) || isSunday || isSecondOrFourthSaturday;

      let status = 'Working Day';
      if (isHoliday) {
        status = 'Holiday';
      } else if (workedHours === 0) {
        status = 'Absent';
      } else if (workedHours < hoursPerDay) {
        status = 'Half Day';
      }

      dayWise.push({
        date: dateStr,
        dayName,
        workedHours: workedHours,
        expectedHours: hoursPerDay,
        status,
      });
    }

    return response.send(res, 'Day-wise work summary fetched successfully', {
      year: checkedYear?.year,
      month: checkedMonth?.month,
      totalDays,
      dayWise,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getDayWiseWorkSummary = getDayWiseWorkSummary;
