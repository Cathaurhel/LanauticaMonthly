const MONTH_MAP = {
  jan: 0, feb: 1, peb: 1, mar: 2, apr: 3, may: 4, mei: 4, jun: 5,
  jul: 6, aug: 7, agu: 7, agt: 7, sep: 8, oct: 9, okt: 9, nov: 10, nop: 10, dec: 11, des: 11,
  january: 0, february: 1, march: 2, june: 5, july: 6, august: 7, october: 9, december: 11,
  januari: 0, februari: 1, maret: 2, april: 3, juni: 5,
  juli: 6, agustus: 7, september: 8, oktober: 9, november: 10, desember: 11
};

function parseSocialDate(input, tzOffset) {
  const parts = input.split(/·|-|@|at/i);
  if (parts.length !== 2) {
    return { success: false, error: "Format tanggal tidak dikenali (gunakan delimiter atau standard date)" };
  }

  const timePart = parts[0].trim();
  const datePart = parts[1].trim();

  let [time, modifier] = timePart.replace(":", ".").split(/\s+/);
  if (!time) return { success: false, error: "Format waktu tidak valid" };

  let [hoursStr, minutesStr] = time.split(".");
  let hours = parseInt(hoursStr, 10);
  let minutes = parseInt(minutesStr, 10);

  if (isNaN(hours) || isNaN(minutes)) {
    return { success: false, error: "Waktu jam/menit tidak valid" };
  }

  if (modifier) {
    const modUpper = modifier.toUpperCase();
    if (modUpper !== "AM" && modUpper !== "PM") {
      return { success: false, error: "Format modifier AM/PM salah" };
    }
    if (modUpper === "PM" && hours !== 12) hours += 12;
    if (modUpper === "AM" && hours === 12) hours = 0;
  }

  const dateParts = datePart.split(/\s+/);
  if (dateParts.length !== 3) {
    return { success: false, error: "Format tanggal salah (butuh Hari Bulan Tahun)" };
  }

  const day = parseInt(dateParts[0], 10);
  const month = MONTH_MAP[dateParts[1].toLowerCase()];
  const year = parseInt(dateParts[2], 10);

  if (isNaN(day) || month === undefined || isNaN(year)) {
    return { success: false, error: "Hari, bulan, atau tahun tidak valid" };
  }

  let date;
  if (tzOffset === "local") {
    date = new Date(year, month, day, hours, minutes, 0);
  } else {
    const cleanOffset = tzOffset.replace("GMT", "");
    const isoString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00${cleanOffset}`;
    date = new Date(isoString);
  }

  if (isNaN(date.getTime())) {
    return { success: false, error: "Hasil tanggal tidak valid" };
  }

  return { success: true, value: date };
}
