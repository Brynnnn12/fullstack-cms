import type { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { prisma } from "../config/database.js";
import { createSuccessResponse } from "../utils/apiResponse.js";

export const getDashboardStats = asyncHandler(
  async (req: Request, res: Response) => {
    // Get total assets count
    const totalAssets = await prisma.asset.count();

    // Get currently borrowed assets (loans with status ONGOING, OVERDUE, ISSUE)
    const borrowedAssets = await prisma.loan.count({
      where: {
        status: {
          in: ["ONGOING", "OVERDUE", "ISSUE"],
        },
      },
    });

    // Get loans this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59
    );

    const loansThisMonth = await prisma.loan.count({
      where: {
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    // Get monthly loan trends for the last 6 months
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(
        now.getFullYear(),
        now.getMonth() - i + 1,
        0,
        23,
        59,
        59
      );

      const count = await prisma.loan.count({
        where: {
          createdAt: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
      });

      const monthName = monthStart.toLocaleDateString("id-ID", {
        month: "short",
      });
      monthlyTrends.push({
        month: monthName,
        peminjaman: count,
      });
    }

    // Calculate percentage change from last month
    const lastMonthLoans = monthlyTrends[4]?.peminjaman || 0;
    const thisMonthLoans = monthlyTrends[5]?.peminjaman || 0;
    const assetsChange =
      lastMonthLoans > 0
        ? Math.round(((thisMonthLoans - lastMonthLoans) / lastMonthLoans) * 100)
        : 0;

    // Calculate borrowed percentage
    const borrowedPercentage =
      totalAssets > 0 ? Math.round((borrowedAssets / totalAssets) * 100) : 0;

    const stats = {
      totalAssets: {
        value: totalAssets,
        change: assetsChange > 0 ? `+${assetsChange}` : assetsChange.toString(),
        changeDesc: "dari bulan lalu",
      },
      borrowedAssets: {
        value: borrowedAssets,
        percentage: borrowedPercentage,
        percentageDesc: `dari total aset`,
      },
      loansThisMonth: {
        value: loansThisMonth,
        change: assetsChange > 0 ? `+${assetsChange}` : assetsChange.toString(),
        changeDesc: "dari bulan lalu",
      },
      monthlyTrends,
    };

    res.json(
      createSuccessResponse(
        "Dashboard statistics retrieved successfully",
        stats
      )
    );
  }
);
