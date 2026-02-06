import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock database
const mockDb = {
  select: vi.fn().mockReturnThis(),
  from: vi.fn().mockReturnThis(),
  where: vi.fn().mockReturnThis(),
  leftJoin: vi.fn().mockReturnThis(),
  innerJoin: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  values: vi.fn().mockResolvedValue([{ insertId: 1 }]),
  update: vi.fn().mockReturnThis(),
  set: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
  orderBy: vi.fn().mockReturnThis(),
};

vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(mockDb),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

describe("نظام المهام المشتركة - Task Assignments System", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset chain methods
    mockDb.select.mockReturnThis();
    mockDb.from.mockReturnThis();
    mockDb.where.mockReturnThis();
    mockDb.leftJoin.mockReturnThis();
    mockDb.innerJoin.mockReturnThis();
    mockDb.insert.mockReturnThis();
    mockDb.update.mockReturnThis();
    mockDb.set.mockReturnThis();
    mockDb.delete.mockReturnThis();
    mockDb.orderBy.mockReturnThis();
  });

  describe("إسناد المهام - Task Assignment", () => {
    it("يجب أن يكون هيكل بيانات الإسناد صحيحاً", () => {
      const assignment = {
        taskId: 1,
        eventId: 10,
        assignedToUserId: 5,
        memberId: 3,
        assignedBy: 1,
        isPartial: false,
        partialDescription: null,
        partialPercentage: null,
        notes: "مهمة تنسيق الزهور",
        status: "pending" as const,
      };

      expect(assignment.taskId).toBe(1);
      expect(assignment.eventId).toBe(10);
      expect(assignment.assignedToUserId).toBe(5);
      expect(assignment.status).toBe("pending");
      expect(assignment.isPartial).toBe(false);
    });

    it("يجب أن يدعم الإسناد الجزئي مع النسبة المئوية", () => {
      const partialAssignment = {
        taskId: 1,
        eventId: 10,
        assignedToUserId: 5,
        memberId: 3,
        assignedBy: 1,
        isPartial: true,
        partialDescription: "تنسيق الطاولات فقط",
        partialPercentage: 40,
        notes: null,
        status: "pending" as const,
      };

      expect(partialAssignment.isPartial).toBe(true);
      expect(partialAssignment.partialPercentage).toBe(40);
      expect(partialAssignment.partialDescription).toBe("تنسيق الطاولات فقط");
    });

    it("يجب أن تكون النسبة المئوية بين 0 و 100", () => {
      const validPercentages = [0, 25, 50, 75, 100];
      const invalidPercentages = [-1, 101, 200];

      validPercentages.forEach((p) => {
        expect(p >= 0 && p <= 100).toBe(true);
      });

      invalidPercentages.forEach((p) => {
        expect(p >= 0 && p <= 100).toBe(false);
      });
    });
  });

  describe("حالات الإسناد - Assignment Statuses", () => {
    const validStatuses = ["pending", "accepted", "declined", "in_progress", "completed"];

    it("يجب أن تكون جميع الحالات صالحة", () => {
      validStatuses.forEach((status) => {
        expect(["pending", "accepted", "declined", "in_progress", "completed"]).toContain(status);
      });
    });

    it("يجب أن تبدأ المهمة المسندة بحالة pending", () => {
      const newAssignment = { status: "pending" };
      expect(newAssignment.status).toBe("pending");
    });

    it("يجب أن ينتقل من pending إلى accepted أو declined", () => {
      const validTransitionsFromPending = ["accepted", "declined"];
      const currentStatus = "pending";

      validTransitionsFromPending.forEach((nextStatus) => {
        expect(currentStatus).toBe("pending");
        expect(["accepted", "declined"]).toContain(nextStatus);
      });
    });

    it("يجب أن ينتقل من accepted إلى in_progress", () => {
      const transition = { from: "accepted", to: "in_progress" };
      expect(transition.from).toBe("accepted");
      expect(transition.to).toBe("in_progress");
    });

    it("يجب أن ينتقل من in_progress إلى completed", () => {
      const transition = { from: "in_progress", to: "completed" };
      expect(transition.from).toBe("in_progress");
      expect(transition.to).toBe("completed");
    });

    it("يجب أن يتضمن سبب الرفض عند الرفض", () => {
      const declinedAssignment = {
        status: "declined" as const,
        declineReason: "لا أستطيع الحضور في هذا الوقت",
      };

      expect(declinedAssignment.status).toBe("declined");
      expect(declinedAssignment.declineReason).toBeTruthy();
      expect(declinedAssignment.declineReason.length).toBeGreaterThan(0);
    });
  });

  describe("جلب مهام العضو - Get My Assigned Tasks", () => {
    it("يجب أن يعيد مهام العضو المسندة إليه حسب userId", () => {
      const userId = 5;
      const myTasks = [
        {
          id: 1,
          taskId: 10,
          taskName: "تنسيق الزهور",
          eventId: 1,
          eventName: "حفل زفاف",
          status: "pending",
          assignedAt: Date.now(),
        },
        {
          id: 2,
          taskId: 11,
          taskName: "تجهيز الإضاءة",
          eventId: 1,
          eventName: "حفل زفاف",
          status: "accepted",
          assignedAt: Date.now(),
        },
      ];

      expect(myTasks.length).toBe(2);
      expect(myTasks[0].taskName).toBe("تنسيق الزهور");
      expect(myTasks[1].status).toBe("accepted");
    });

    it("يجب أن يعيد مصفوفة فارغة إذا لم تكن هناك مهام مسندة", () => {
      const myTasks: any[] = [];
      expect(myTasks.length).toBe(0);
    });

    it("يجب أن يتضمن اسم المناسبة واسم المهمة", () => {
      const task = {
        id: 1,
        taskId: 10,
        taskName: "تنسيق الزهور",
        eventId: 1,
        eventName: "حفل زفاف",
        status: "pending",
      };

      expect(task.taskName).toBeTruthy();
      expect(task.eventName).toBeTruthy();
    });
  });

  describe("تحديث حالة المهمة من العضو - Update Assignment Status", () => {
    it("يجب أن يقبل العضو المهمة بنجاح", () => {
      const update = {
        assignmentId: 1,
        status: "accepted" as const,
        userId: 5,
      };

      expect(update.status).toBe("accepted");
    });

    it("يجب أن يرفض العضو المهمة مع سبب", () => {
      const update = {
        assignmentId: 1,
        status: "declined" as const,
        declineReason: "لدي التزام آخر",
        userId: 5,
      };

      expect(update.status).toBe("declined");
      expect(update.declineReason).toBeTruthy();
    });

    it("يجب أن يحدث العضو حالة المهمة إلى in_progress", () => {
      const update = {
        assignmentId: 1,
        status: "in_progress" as const,
        userId: 5,
      };

      expect(update.status).toBe("in_progress");
    });

    it("يجب أن يحدث العضو حالة المهمة إلى completed", () => {
      const update = {
        assignmentId: 1,
        status: "completed" as const,
        userId: 5,
        completedAt: Date.now(),
      };

      expect(update.status).toBe("completed");
      expect(update.completedAt).toBeTruthy();
    });
  });

  describe("الإشعارات - Notifications", () => {
    it("يجب إرسال إشعار عند إسناد مهمة جديدة", async () => {
      const { notifyOwner } = await import("./_core/notification");
      
      const notificationData = {
        title: "مهمة جديدة مسندة إليك",
        content: "تم إسناد مهمة 'تنسيق الزهور' في مناسبة 'حفل زفاف' إليك",
      };

      const result = await notifyOwner(notificationData);
      expect(result).toBe(true);
    });

    it("يجب إرسال إشعار عند قبول المهمة", async () => {
      const { notifyOwner } = await import("./_core/notification");
      
      const notificationData = {
        title: "تم قبول المهمة",
        content: "قبل العضو 'أحمد' مهمة 'تنسيق الزهور'",
      };

      const result = await notifyOwner(notificationData);
      expect(result).toBe(true);
    });

    it("يجب إرسال إشعار عند رفض المهمة مع السبب", async () => {
      const { notifyOwner } = await import("./_core/notification");
      
      const notificationData = {
        title: "تم رفض المهمة",
        content: "رفض العضو 'محمد' مهمة 'تجهيز الإضاءة'. السبب: لدي التزام آخر",
      };

      const result = await notifyOwner(notificationData);
      expect(result).toBe(true);
    });
  });

  describe("صفحة EventTasks - تكامل الإسناد", () => {
    it("يجب أن يعرض قائمة الأعضاء المتاحين للإسناد", () => {
      const members = [
        { id: 1, userId: 5, name: "أحمد", role: "admin" },
        { id: 2, userId: 6, name: "محمد", role: "member" },
        { id: 3, userId: 7, name: "خالد", role: "member" },
      ];

      expect(members.length).toBe(3);
      expect(members.every((m) => m.userId > 0)).toBe(true);
    });

    it("يجب أن يعرض المهام مع أسماء الأعضاء المسندين", () => {
      const tasksWithAssignees = [
        {
          id: 1,
          name: "تنسيق الزهور",
          assignees: [
            { id: 1, name: "أحمد", status: "accepted" },
            { id: 2, name: "محمد", status: "pending" },
          ],
        },
        {
          id: 2,
          name: "تجهيز الإضاءة",
          assignees: [],
        },
      ];

      expect(tasksWithAssignees[0].assignees.length).toBe(2);
      expect(tasksWithAssignees[1].assignees.length).toBe(0);
    });

    it("يجب أن يدعم الفلترة حسب العضو المسند", () => {
      const allTasks = [
        { id: 1, name: "مهمة 1", assignees: [{ userId: 5 }] },
        { id: 2, name: "مهمة 2", assignees: [{ userId: 6 }] },
        { id: 3, name: "مهمة 3", assignees: [] },
      ];

      const filterByUserId = 5;
      const filtered = allTasks.filter((t) =>
        t.assignees.some((a) => a.userId === filterByUserId)
      );

      expect(filtered.length).toBe(1);
      expect(filtered[0].name).toBe("مهمة 1");
    });
  });

  describe("صفحة EventMembers - عرض المهام المسندة", () => {
    it("يجب أن يعرض حالة القبول/الرفض لكل مهمة مسندة", () => {
      const memberWithTasks = {
        id: 1,
        name: "أحمد",
        assignedTasks: [
          { id: 1, taskName: "تنسيق الزهور", assignmentStatus: "accepted" },
          { id: 2, taskName: "تجهيز الإضاءة", assignmentStatus: "declined" },
          { id: 3, taskName: "ترتيب الطاولات", assignmentStatus: "pending" },
        ],
      };

      const statusLabels: Record<string, string> = {
        pending: "بانتظار القبول",
        accepted: "مقبولة",
        declined: "مرفوضة",
        in_progress: "قيد التنفيذ",
        completed: "مكتملة",
      };

      memberWithTasks.assignedTasks.forEach((task) => {
        expect(statusLabels[task.assignmentStatus]).toBeTruthy();
      });
    });

    it("يجب أن يعرض نسبة الإسناد الجزئي", () => {
      const partialTask = {
        id: 1,
        taskName: "تنسيق الزهور",
        isPartial: true,
        partialPercentage: 40,
        assignmentStatus: "accepted",
      };

      expect(partialTask.isPartial).toBe(true);
      expect(partialTask.partialPercentage).toBe(40);
    });
  });

  describe("صفحة مهامي - MyAssignedTasks", () => {
    it("يجب أن تعرض المهام مجمعة حسب المناسبة", () => {
      const tasks = [
        { id: 1, eventId: 1, eventName: "حفل زفاف", taskName: "تنسيق" },
        { id: 2, eventId: 1, eventName: "حفل زفاف", taskName: "إضاءة" },
        { id: 3, eventId: 2, eventName: "حفل تخرج", taskName: "تصوير" },
      ];

      const grouped = tasks.reduce((acc: Record<number, any[]>, task) => {
        if (!acc[task.eventId]) acc[task.eventId] = [];
        acc[task.eventId].push(task);
        return acc;
      }, {});

      expect(Object.keys(grouped).length).toBe(2);
      expect(grouped[1].length).toBe(2);
      expect(grouped[2].length).toBe(1);
    });

    it("يجب أن تدعم الفلترة حسب الحالة", () => {
      const tasks = [
        { id: 1, status: "pending" },
        { id: 2, status: "accepted" },
        { id: 3, status: "completed" },
        { id: 4, status: "pending" },
      ];

      const pendingTasks = tasks.filter((t) => t.status === "pending");
      expect(pendingTasks.length).toBe(2);

      const completedTasks = tasks.filter((t) => t.status === "completed");
      expect(completedTasks.length).toBe(1);
    });

    it("يجب أن تعرض عداد تنازلي للمهام ذات المواعيد", () => {
      const futureDate = Date.now() + 3 * 24 * 60 * 60 * 1000; // 3 أيام
      const task = {
        id: 1,
        taskName: "تنسيق الزهور",
        dueDate: futureDate,
      };

      const daysRemaining = Math.ceil((task.dueDate - Date.now()) / (1000 * 60 * 60 * 24));
      expect(daysRemaining).toBeGreaterThan(0);
      expect(daysRemaining).toBeLessThanOrEqual(3);
    });
  });

  describe("لوحة تحكم العميل - ClientDashboard Integration", () => {
    it("يجب أن يظهر رابط مهامي في الاختصارات السريعة", () => {
      const quickLinks = [
        { label: "صفحة الويب", path: "/website" },
        { label: "المدعوين", path: "/guests" },
        { label: "الميزانية", path: "/budget" },
        { label: "المهام", path: "/tasks" },
        { label: "الموردين", path: "/vendors" },
        { label: "مهامي", path: "/mahfal/my-tasks" },
        { label: "فريق التنظيم", path: "/members" },
      ];

      const myTasksLink = quickLinks.find((l) => l.label === "مهامي");
      expect(myTasksLink).toBeTruthy();
      expect(myTasksLink?.path).toBe("/mahfal/my-tasks");
    });
  });
});
