const Response = require('./response');
const response = new Response.init();

const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const path = require('path');
const ejs = require('ejs');

const configDtl = require('../../config/config');
const logModel = require('../models/logs.model');
const holidayModel = require('../models/holidays.model');

const catchBlock = async (res, error) => {
  try {
    await logModel.addItem({
      message: error?.message || 'Unknown error',
      stack: error?.stack?.toString() || '',
      type: 'error',
    });
  } catch (logError) {
    console.error('Failed to log error:', logError);
  }
  console.log('Error', error);
  return response.internalServerError(res, error.message || 'Something went wrong');
};
module.exports.catchBlock = catchBlock;

const generateOtp = () => {
  let digits = '0123456789';
  let otp = '';
  let len = digits.length;

  for (let i = 0; i < 6; i++) {
    otp += digits[Math.floor(Math.random() * len)];
  }

  return otp;
};
module.exports.generateOtp = generateOtp;

const sendMail = async (to, subject, templateName, data) => {
  try {
    const templatePath = path.join(__dirname, '../views', `${templateName}.ejs`);
    const htmlTemplate = await ejs.renderFile(templatePath, data);

    const transporter = nodemailer.createTransport({
      host: 'smtp.mailtrap.io',
      port: 2525,
      secure: false,
      auth: {
        user: configDtl?.smtp?.email_user,
        pass: configDtl?.smtp?.email_password,
      },
    });

    const mailOptions = {
      from: `"Attendance App" ${configDtl?.smtp?.email_user}`,
      to,
      subject,
      html: htmlTemplate,
    };

    // Send mail
    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error.message);
    return false;
  }
};
module.exports.sendMail = sendMail;

const totalWorkingHours = (workSessions = []) => {
  try {
    if (!Array.isArray(workSessions)) return 0;

    let total = 0;

    for (const work of workSessions) {
      if (work.punchIn && work.punchOut) {
        const punchInTime = new Date(work.punchIn);
        const punchOutTime = new Date(work.punchOut);
        total += punchOutTime - punchInTime;
      }
    }

    const totalWorkTime = total / (1000 * 60 * 60);
    const totaltime = Math.round(totalWorkTime * 100) / 100;
    const h = Math.floor(totaltime);
    const m = Math.round((totaltime - h) * 60);

    return `${h}:${m}`;
  } catch (error) {
    console.error('Error total Working Hours:', error.message);
    return false;
  }
};
module.exports.totalWorkingHours = totalWorkingHours;

const totalBreakHours = (punchRecords = []) => {
  try {
    let total = 0;
    let lastPunchOut = null;

    for (const record of punchRecords) {
      if (record.punchOut) {
        lastPunchOut = new Date(record.punchOut);
      } else if (record.punchIn && lastPunchOut) {
        const punchInTime = new Date(record.punchIn);
        total += punchInTime - lastPunchOut;
        lastPunchOut = null;
      }
    }

    const hours = Math.floor(total / (1000 * 60 * 60));
    const minutes = Math.round((total / (1000 * 60)) % 60);

    return `${hours}:${minutes}`;
  } catch (error) {
    console.error('Error total Break Hours:', error.message);
    return false;
  }
};
module.exports.totalBreakHours = totalBreakHours;

const calculateMonthHolidaySummary = ({ year, month, hoursPerDay }) => {
  try {
    const monthIndex = new Date(`${month} 1, ${year}`).getMonth();
    const totalDays = new Date(year, monthIndex + 1, 0).getDate();

    let totalHolidays = 0;
    let saturdayCount = 0;

    for (let day = 1; day <= totalDays; day++) {
      const currentDate = new Date(year, monthIndex, day);
      const dayOfWeek = currentDate.getDay();

      if (dayOfWeek === 0) {
        totalHolidays++;
      }

      if (dayOfWeek === 6) {
        saturdayCount++;
        if (saturdayCount === 2 || saturdayCount === 4) {
          totalHolidays++;
        }
      }
    }

    const totalWorkingDay = totalDays - totalHolidays;
    const totalWorkingHours = totalWorkingDay * hoursPerDay;

    return {
      totalDays,
      totalHolidays,
      totalWorkingDay,
      totalWorkingHours,
    };
  } catch (error) {
    console.error('Error Month Holiday Summary:', error.message);
    return false;
  }
};
module.exports.calculateMonthHolidaySummary = calculateMonthHolidaySummary;

const monthWiseAutoHolidayCalculate = async ({ yearDoc, monthDoc }) => {
  try {
    const year = parseInt(yearDoc.year);
    const monthName = monthDoc.month;
    const monthIndex = new Date(`${monthName} 1, ${year}`).getMonth();
    const totalDays = new Date(year, monthIndex + 1, 0).getDate();

    let saturdayCount = 0;
    const holidays = [];

    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(Date.UTC(year, monthIndex, day));
      const dayOfWeek = date.getUTCDay();

      if (dayOfWeek === 0) {
        holidays.push({
          title: 'Sunday Holiday',
          date,
          description: 'Weekly off - Sunday',
          type: 'company',
        });
      } else if (dayOfWeek === 6) {
        saturdayCount++;
        if (saturdayCount === 2 || saturdayCount === 4) {
          holidays.push({
            title: `${saturdayCount}th Saturday Holiday`,
            date,
            description: `Company holiday on ${saturdayCount}th Saturday`,
            type: 'company',
          });
        }
      }
    }

    for (const h of holidays) {
      const exists = await holidayModel.findOne({
        date: h.date,
        year: yearDoc._id,
        month: monthDoc._id,
      });

      if (!exists) {
        await holidayModel.create({
          ...h,
          year: yearDoc._id,
          month: monthDoc._id,
        });
      }
    }

    return holidays.length;
  } catch (error) {
    console.error('Error Month Wise Auto Holiday Calculate :', error.message);
    return false;
  }
};
module.exports.monthWiseAutoHolidayCalculate = monthWiseAutoHolidayCalculate;

const objectId = (id) => {
  return new mongoose.Types.ObjectId(id);
};
module.exports.objectId = objectId;
