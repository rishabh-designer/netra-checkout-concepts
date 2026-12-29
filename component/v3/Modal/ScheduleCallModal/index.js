import React, { useState } from "react";

import { Modal } from "react-bootstrap";

import style from "./style.module.css";
import BackButton from "../../FormElements/BackButton";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import dayjs from "dayjs";
import ButtonItem from "../../Button";
import ArrowRight from "../../Icons/ArrowRight";

const generateDays = () => {
  const days = [];
  const today = dayjs();
  let i = 0;

  while (days.length < 7) {
    const date = today.add(i, "days");
    const dayOfWeek = date.day(); // 0 = Sun, 6 = Sat

    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const isToday = date.isSame(today, "day");
      days.push({
        id: days.length + 1,
        label: date.format("D"), // e.g. 11
        day: isToday ? "Today" : date.format("ddd"), // Today / Mon / Tue
        date: date.format("YYYY-MM-DD"),
        isToday: isToday
      });
    }

    i++;
  }
  return days;
};

const generateTimes = (isToday = false) => {
  const times = [
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 1:00 PM",
    "1:00 PM - 2:00 PM",
    "3:00 PM - 4:00 PM",
    "4:00 PM - 5:00 PM",
    "5:00 PM - 6:00 PM",
  ];

  if (!isToday) return times;

  // Filter times based on current time for today
  const currentTime = dayjs();
  const currentHour = currentTime.hour();
  const currentMinute = currentTime.minute();
  
  // Convert current time to the same format as our time slots for comparison
  return times.filter(timeSlot => {
    // Extract start time from the time slot (e.g., "10:00 AM" from "10:00 AM - 11:00 AM")
    const startTime = timeSlot.split(" - ")[0];
    const [time, period] = startTime.split(" ");
    let [hour, minute] = time.split(":").map(Number);
    
    // Convert to 24-hour format
    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;
    
    // Compare with current time
    if (hour > currentHour) return true;
    if (hour < currentHour) return false;
    return minute > currentMinute;
  });
};

export default function ScheduleCallModal(props) {
  const { show, handleClose, handleSubmit } = props;
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  
  // Generate days and times when component mounts
  const [days] = useState(generateDays());
   const [times, setTimes] = useState(generateTimes());

  // When a day is selected, update the available times
  const handleDaySelect = (day) => {
    setSelectedDay(day);
    if (day.isToday) {
      setTimes(generateTimes(true));
    } else {
      setTimes(generateTimes(false));
    }
    // Reset selected time when day changes
    setSelectedTime(null);
  };

  const handleBookSlot = () => {
    if (selectedDay && selectedTime) {
      setSelectedDay(null);
      setSelectedTime(null);
      handleSubmit({ selectedDay, selectedTime });
    } else {
      alert("Please select both a day and a time slot.");
    }
  };

  // Filter out today if no time slots are available
  const filteredDays = days.filter(day => {
    if (day.isToday) {
      const todayTimes = generateTimes(true);
      return todayTimes.length > 0;
    }
    return true;
  });

  return (
    <Modal show={show} centered className={style.rvwCnfrmMdlOuter}>
      <Modal.Body className={style.rvwCnfrmMdlBody}>
        <div className="d-flex justify-content-end mb-2">
          <BackButton
            icon={<CrossIcon />}
            closeButton={true}
            onClick={()=>{
              setSelectedDay(null);
              setSelectedTime(null);
              handleClose()
            }}
            customClass="position-static"
          />
        </div>
        <h3 className="font28-b text-secondary mb-4 text-start">Schedule Your Call</h3>
        <div>
          {/* Day Selector */}
          <h4 className="font18-b">Select A Day <span className={style.required}>*</span></h4>
          <div className={style.dayContainer}>
            {filteredDays.map((day) => (
              <>
                <button
                  key={day.id}
                  className={`${style.dayBtn} ${selectedDay?.id === day.id ? style.active : ""}`}
                  onClick={() => handleDaySelect(day)}
                >
                  <span className="font18-b">{day.label}</span>
                  <p className="font12-m">{day.day}</p>
                  {/* Add span only after Friday */}
                </button>
                {day.day === "Fri" && <span className={style.separator}></span>}
              </>
            ))}
          </div>


          {/* Time Selector */}
          <h4 className="font18-b">
            Select A Time <span className={style.required}>*</span>
          </h4>
          <div className={style.timeContainer}>
            {times.map((time) => (
              <button
                key={time}
                className={`${style.timeBtn} ${selectedTime === time ? style.active : ""
                  }`}
                onClick={() => setSelectedTime(time)}
              >
                <span className="font14-b"> {time}</span>
              </button>
            ))}
          </div>
          <hr></hr>
          <ButtonItem
            title="Book Slot"
            variante="secondary"
            size="big"
            rightIcon={<ArrowRight />}
            disabled={!selectedDay || !selectedTime}
            onClick={handleBookSlot}
            className="w-100"
          />
        </div>
      </Modal.Body>
    </Modal>
  );
}
