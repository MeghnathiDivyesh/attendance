const Response = require('../../utils/response');
const response = new Response.init();

const collectionName = require('../../../config/models');
const { catchBlock, objectId } = require('../../utils/utils.helper');

const userModel = require('../../models/users.model');
const yearModel = require('../../models/years.model');
const monthModel = require('../../models/months.model');
const holidayModel = require('../../models/holidays.model');
const attendanceModel = require('../../models/daily.attendance.model');

const list = async (req, res) => {
  try {
    const { page = 1, pageRow = 10, search } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    let pipeline = [
      {
        $lookup: {
          from: collectionName?.users,
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
    ];

    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { 'user.firstName': { $regex: search, $options: 'i' } },
            { 'user.lastName': { $regex: search, $options: 'i' } },
            { 'user.email': { $regex: search, $options: 'i' } },
          ],
        },
      });
    }

    const totalRecordPipeline = [...pipeline, { $count: 'total' }];
    const totalResult = await attendanceModel.aggregate(totalRecordPipeline);
    const total = totalResult.length > 0 ? totalResult[0].total : 0;

    pipeline.push({
      $project: {
        _id: 1,
        workDate: 1,
        totalWorkingHours: 1,
        totalBreakHours: 1,
        punchRecords: 1,
        'user._id': 1,
        'user.firstName': 1,
        'user.lastName': 1,
        'user.email': 1,
      },
    });

    pipeline.push({ $sort: { _id: -1 } }, { $skip: skip }, { $limit: Number(pageRow) });

    const attendance = await attendanceModel.aggregate(pipeline);

    return response.send(res, 'Attendance records fetched successfully', {
      currentPage: page,
      total,
      totalPages: Math.ceil(total / Number(pageRow)),
      pageSize: Number(pageRow),
      attendance: attendance,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.list = list;

const getMonthlyWorkSummary = async (req, res) => {
  try {
    const { page = 1, pageRow = 10, year, month, search } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    const checkedYear = await yearModel.findById(year);
    if (!checkedYear) {
      return response.sendFail(res, `Year  not found`);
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

    const userQuery = {};
    if (search) {
      userQuery.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const totalUsers = await userModel.countDocuments(userQuery);
    const users = await userModel.find(userQuery).sort({ firstName: 1 }).skip(skip).limit(Number(pageRow)).lean();

    const userIds = users.map((u) => u._id);
    const records = await attendanceModel.find({
      userId: { $in: userIds },
      workDate: { $gte: startDate, $lte: endDate },
    });

    const targetHours = parseFloat(checkedMonth.totalWorkingHours || 0);

    const userHoursMap = {};
    for (const record of records) {
      const uid = record.userId.toString();
      const hours = parseFloat(record.totalWorkingHours || 0);
      if (!userHoursMap[uid]) userHoursMap[uid] = 0;
      if (!isNaN(hours)) userHoursMap[uid] += hours;
    }

    const attendance = users.map((user) => {
      const totalWorkedHours = userHoursMap[user._id.toString()] || 0;
      const remainingHours = Math.max(targetHours - totalWorkedHours, 0);
      const progress = targetHours > 0 ? ((totalWorkedHours / targetHours) * 100).toFixed(2) + '%' : '0%';
      return {
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
        targetHours: targetHours,
        workedHours: totalWorkedHours,
        remainingHours: remainingHours,
        progress,
      };
    });

    return response.send(res, 'Monthly summary fetched successfully', {
      currentPage: Number(page),
      total: totalUsers,
      totalPages: Math.ceil(totalUsers / Number(pageRow)),
      pageSize: Number(pageRow),
      month: checkedMonth?.month,
      year: checkedYear?.year,
      attendance,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getMonthlyWorkSummary = getMonthlyWorkSummary;

const getDayWiseWorkSummary = async (req, res) => {
  try {
    const { userId, year, month } = req.query;

    const users = await userModel.findById(userId).select('firstName lastName');

    const checkedYear = await yearModel.findById(year);
    if (!checkedYear) {
      return response.sendFail(res, `Year  not found`);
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

    const holidays = await holidayModel.find({
      year: checkedYear?._id,
      month: checkedMonth?._id,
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
    const dayNumber = new Date().getDate();
    for (let day = 1; day <= dayNumber; day++) {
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
      users,
      dayWise,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getDayWiseWorkSummary = getDayWiseWorkSummary;
