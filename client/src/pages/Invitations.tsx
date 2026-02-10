import { useState } from "react";
// Header handled by AutoAppShell

import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Mail,
  MessageSquare,
  Send,
  Users,
  Calendar,
  MapPin,
  Clock,
  Plus,
  Search,
  Filter,
  Download,
  Share2,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";

export function Invitations() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Dummy data for invitations
  const invitations = [
    {
      id: 1,
      eventName: "حفل زفاف أحمد وفاطمة",
      eventType: "زفاف",
      eventDate: "2026-03-15",
      eventTime: "18:00",
      location: "قاعة الفخامة - الرياض",
      sentDate: "2026-02-01",
      totalSent: 250,
      confirmed: 180,
      pending: 50,
      declined: 20,
      status: "active",
    },
    {
      id: 2,
      eventName: "عيد ميلاد سارة",
      eventType: "عيد ميلاد",
      eventDate: "2026-02-20",
      eventTime: "16:00",
      location: "منتجع النخيل - جدة",
      sentDate: "2026-01-25",
      totalSent: 80,
      confirmed: 65,
      pending: 10,
      declined: 5,
      status: "active",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-100">


      <main className="flex-1 container py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[var(--mahfal-primary-dark)] mb-2">
            إدارة الدعوات
          </h1>
          <p className="text-gray-600">
            أرسل واستقبل وتتبع دعوات مناسباتك بكل سهولة
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 border-l-4 border-[var(--mahfal-primary-dark)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">إجمالي الدعوات</p>
                <p className="text-3xl font-bold text-[var(--mahfal-primary-dark)]">330</p>
              </div>
              <Send className="w-12 h-12 text-[var(--mahfal-primary-dark)] opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-green-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">مؤكدة</p>
                <p className="text-3xl font-bold text-green-600">245</p>
              </div>
              <CheckCircle2 className="w-12 h-12 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">قيد الانتظار</p>
                <p className="text-3xl font-bold text-amber-500">60</p>
              </div>
              <AlertCircle className="w-12 h-12 text-amber-500 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-l-4 border-red-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">معتذرة</p>
                <p className="text-3xl font-bold text-red-600">25</p>
              </div>
              <XCircle className="w-12 h-12 text-red-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Filters and Actions */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="ابحث عن مناسبة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          <Select value={selectedEvent} onValueChange={setSelectedEvent}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="المناسبة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع المناسبات</SelectItem>
              <SelectItem value="wedding">زفاف</SelectItem>
              <SelectItem value="birthday">عيد ميلاد</SelectItem>
              <SelectItem value="graduation">تخرج</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="confirmed">مؤكدة</SelectItem>
              <SelectItem value="pending">قيد الانتظار</SelectItem>
              <SelectItem value="declined">معتذرة</SelectItem>
            </SelectContent>
          </Select>

          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-[var(--mahfal-primary-dark)] hover:bg-[var(--color-primary)] text-white">
                <Plus className="w-5 h-5 ml-2" />
                إرسال دعوة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl text-[var(--mahfal-primary-dark)]">
                  إرسال دعوة جديدة
                </DialogTitle>
                <DialogDescription>
                  اختر المناسبة وأدخل تفاصيل الدعوة
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    المناسبة
                  </label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المناسبة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">حفل زفاف أحمد وفاطمة</SelectItem>
                      <SelectItem value="2">عيد ميلاد سارة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    طريقة الإرسال
                  </label>
                  <Tabs defaultValue="email" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="email">
                        <Mail className="w-4 h-4 ml-2" />
                        بريد إلكتروني
                      </TabsTrigger>
                      <TabsTrigger value="sms">
                        <MessageSquare className="w-4 h-4 ml-2" />
                        رسالة نصية
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="email" className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          البريد الإلكتروني
                        </label>
                        <Textarea
                          placeholder="أدخل البريد الإلكتروني (كل بريد في سطر)"
                          rows={5}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="sms" className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          رقم الجوال
                        </label>
                        <Textarea
                          placeholder="أدخل رقم الجوال (كل رقم في سطر)"
                          rows={5}
                        />
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    رسالة شخصية (اختياري)
                  </label>
                  <Textarea
                    placeholder="أضف رسالة شخصية للمدعوين..."
                    rows={3}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="submit"
                  className="bg-[var(--mahfal-primary-dark)] hover:bg-[var(--color-primary)]"
                >
                  <Send className="w-4 h-4 ml-2" />
                  إرسال الدعوات
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Invitations List */}
        <div className="space-y-6">
          {invitations.map((invitation) => (
            <Card key={invitation.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Event Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-[var(--mahfal-primary-dark)] mb-2">
                        {invitation.eventName}
                      </h3>
                      <Badge className="bg-[var(--mahfal-primary-dark)]/10 text-[var(--mahfal-primary-dark)] hover:bg-[var(--mahfal-primary-dark)]/20">
                        {invitation.eventType}
                      </Badge>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-green-600 text-green-600"
                    >
                      نشطة
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="w-5 h-5 ml-2 text-[var(--mahfal-primary-dark)]" />
                      <span>{invitation.eventDate}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="w-5 h-5 ml-2 text-[var(--mahfal-primary-dark)]" />
                      <span>{invitation.eventTime}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <MapPin className="w-5 h-5 ml-2 text-[var(--mahfal-primary-dark)]" />
                      <span>{invitation.location}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Users className="w-5 h-5 ml-2 text-[var(--mahfal-primary-dark)]" />
                      <span>{invitation.totalSent} مدعو</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex gap-4 mb-4">
                    <div className="flex items-center">
                      <CheckCircle2 className="w-5 h-5 ml-1 text-green-600" />
                      <span className="text-sm font-medium text-green-600">
                        {invitation.confirmed} مؤكدة
                      </span>
                    </div>
                    <div className="flex items-center">
                      <AlertCircle className="w-5 h-5 ml-1 text-amber-500" />
                      <span className="text-sm font-medium text-amber-500">
                        {invitation.pending} قيد الانتظار
                      </span>
                    </div>
                    <div className="flex items-center">
                      <XCircle className="w-5 h-5 ml-1 text-red-600" />
                      <span className="text-sm font-medium text-red-600">
                        {invitation.declined} معتذرة
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex lg:flex-col gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 border-[var(--mahfal-primary-dark)] text-[var(--mahfal-primary-dark)] hover:bg-[var(--mahfal-primary-dark)] hover:text-white"
                  >
                    <Eye className="w-4 h-4 ml-2" />
                    عرض التفاصيل
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                  >
                    <Share2 className="w-4 h-4 ml-2" />
                    مشاركة
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                  >
                    <Download className="w-4 h-4 ml-2" />
                    تصدير
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {invitations.length === 0 && (
          <Card className="p-12 text-center">
            <Send className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-bold text-gray-600 mb-2">
              لا توجد دعوات بعد
            </h3>
            <p className="text-gray-500 mb-6">
              ابدأ بإرسال دعواتك الأولى لمناسباتك
            </p>
            <Button className="bg-[var(--mahfal-primary-dark)] hover:bg-[var(--color-primary)]">
              <Plus className="w-5 h-5 ml-2" />
              إرسال دعوة جديدة
            </Button>
          </Card>
        )}
      </main>


    </div>
  );
}
