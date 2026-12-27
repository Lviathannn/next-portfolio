import { WakaLeaderBoard, WakaWeek } from "@/@types/wakatime";
import { wakaTimeUrl } from "@/constants/baseURL";
import axios from "axios";

export const getWakaTimeWeekStat = async (): Promise<WakaWeek> => {
  try {
    const res = (
      await axios.get(
        `${wakaTimeUrl}/api/v1/users/current/stats/last_7_days?including_today=true&api_key=${process.env.WAKATIME_API_KEY}`,
      )
    ).data;

    return {
      totalSecond: res?.data?.total_seconds_including_other_language ?? 0,
      dailyAverage: res?.data?.daily_average_including_other_language ?? 0,
    };
  } catch {
    return {
      totalSecond: 0,
      dailyAverage: 0,
    };
  }
};

const getWakaTimeGlobalLeaderBoard = async (): Promise<number | null> => {
  try {
    const res = (
      await axios.get(
        `${wakaTimeUrl}/api/v1/leaders?api_key=${process.env.WAKATIME_API_KEY}`,
      )
    ).data;

    return res?.current_user?.rank ?? null;
  } catch {
    return null;
  }
};

const getWakaTimeLocalLeaderBoard = async (): Promise<number | null> => {
  try {
    const res = (
      await axios.get(
        `${wakaTimeUrl}/api/v1/leaders?country_code=${process.env.WAKATIME_COUNTRY_CODE}&api_key=${process.env.WAKATIME_API_KEY}`,
      )
    ).data;

    return res?.current_user?.rank ?? null;
  } catch {
    return null;
  }
};

export const getWakaTimeLeaderBoard = async (): Promise<WakaLeaderBoard> => {
  const [globalLeaderBoard, localLeaderBoard] = await Promise.all([
    getWakaTimeGlobalLeaderBoard(),
    getWakaTimeLocalLeaderBoard(),
  ]);

  return { globalLeaderBoard, localLeaderBoard };
};
