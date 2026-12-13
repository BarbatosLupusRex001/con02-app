"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

type Language = "en" | "ar"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

// Translation dictionary
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.production": "Production",
    "nav.mixDesigns": "Mix Designs",
    "nav.materials": "Materials",
    "nav.inventory": "Inventory",
    "nav.reports": "Reports",
    "nav.plantStatus": "Plant Status",
    "nav.settings": "Settings",
    
    // Actions
    "action.add": "Add",
    "action.edit": "Edit",
    "action.delete": "Delete",
    "action.save": "Save",
    "action.cancel": "Cancel",
    "action.approve": "Approve",
    "action.reject": "Reject",
    "action.upload": "Upload",
    "action.export": "Export",
    "action.import": "Import",
    
    // Status
    "status.ready": "Ready",
    "status.maintenance": "Maintenance",
    "status.breakdown": "Breakdown",
    
    // Production
    "production.daily": "Daily Production",
    "production.monthly": "Monthly Production",
    "production.project": "Project Total",
    "production.bp1": "BP-1",
    "production.bp2": "BP-2",
    "production.withPump": "With Pump",
    "production.withoutPump": "Without Pump",
    "production.total": "Total",
    
    // Mix Designs
    "mixDesign.name": "Mix Name",
    "mixDesign.grade": "Grade",
    "mixDesign.cement": "Cement (kg/m³)",
    "mixDesign.cementType": "Cement Type",
    "mixDesign.sand": "Sand (kg/m³)",
    "mixDesign.agg1": "Agg 1 (kg/m³)",
    "mixDesign.agg2": "Agg 2 (kg/m³)",
    "mixDesign.waterRatio": "W/C Ratio",
    "mixDesign.additives": "Additives",
    "mixDesign.optionals": "Optional Additives",
    "mixDesign.status": "Status",
    "mixDesign.draft": "Draft",
    "mixDesign.pending": "Pending Approval",
    "mixDesign.approved": "Approved",
    "mixDesign.rejected": "Rejected",
    
    // Materials
    "materials.cement": "Cement",
    "materials.sand": "Sand",
    "materials.agg1": "Aggregate 1",
    "materials.agg2": "Aggregate 2",
    "materials.additives": "Additives",
    "materials.steelFiber": "Steel Fiber",
    "materials.water": "Water",
    "materials.ice": "Ice",
    
    // Inventory
    "inventory.opening": "Opening Balance",
    "inventory.received": "Received",
    "inventory.consumed": "Consumed",
    "inventory.supplied": "Supplied to Site",
    "inventory.closing": "Closing Balance",
    "inventory.variance": "Variance",
    
    // Plant Status
    "plantStatus.title": "Plant Status",
    "plantStatus.comment": "Comment",
    "plantStatus.update": "Update Status",
    
    // Reports
    "reports.dailyReport": "Daily Report",
    "reports.monthlyReport": "Monthly Report",
    "reports.projectReport": "Project Report",
    "reports.materialConsumption": "Material Consumption",
    "reports.pumpSplit": "Pump vs No-Pump",
    
    // Common
    "common.date": "Date",
    "common.quantity": "Quantity",
    "common.unit": "Unit",
    "common.notes": "Notes",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.loading": "Loading...",
    "common.error": "Error",
    "common.success": "Success",
  },
  ar: {
    // Navigation
    "nav.dashboard": "لوحة التحكم",
    "nav.production": "الإنتاج",
    "nav.mixDesigns": "تصميم الخلطات",
    "nav.materials": "المواد",
    "nav.inventory": "المخزون",
    "nav.reports": "التقارير",
    "nav.plantStatus": "حالة المحطة",
    "nav.settings": "الإعدادات",
    
    // Actions
    "action.add": "إضافة",
    "action.edit": "تعديل",
    "action.delete": "حذف",
    "action.save": "حفظ",
    "action.cancel": "إلغاء",
    "action.approve": "موافقة",
    "action.reject": "رفض",
    "action.upload": "رفع",
    "action.export": "تصدير",
    "action.import": "استيراد",
    
    // Status
    "status.ready": "جاهز",
    "status.maintenance": "صيانة",
    "status.breakdown": "عطل",
    
    // Production
    "production.daily": "الإنتاج اليومي",
    "production.monthly": "الإنتاج الشهري",
    "production.project": "إجمالي المشروع",
    "production.bp1": "BP-1",
    "production.bp2": "BP-2",
    "production.withPump": "مع مضخة",
    "production.withoutPump": "بدون مضخة",
    "production.total": "الإجمالي",
    
    // Mix Designs
    "mixDesign.name": "اسم الخلطة",
    "mixDesign.grade": "الدرجة",
    "mixDesign.cement": "أسمنت (كجم/م³)",
    "mixDesign.cementType": "نوع الأسمنت",
    "mixDesign.sand": "رمل (كجم/م³)",
    "mixDesign.agg1": "ركام 1 (كجم/م³)",
    "mixDesign.agg2": "ركام 2 (كجم/م³)",
    "mixDesign.waterRatio": "نسبة م/أسمنت",
    "mixDesign.additives": "الإضافات",
    "mixDesign.optionals": "إضافات اختيارية",
    "mixDesign.status": "الحالة",
    "mixDesign.draft": "مسودة",
    "mixDesign.pending": "في انتظار الموافقة",
    "mixDesign.approved": "معتمد",
    "mixDesign.rejected": "مرفوض",
    
    // Materials
    "materials.cement": "الأسمنت",
    "materials.sand": "الرمل",
    "materials.agg1": "الركام 1",
    "materials.agg2": "الركام 2",
    "materials.additives": "الإضافات",
    "materials.steelFiber": "ألياف فولاذية",
    "materials.water": "الماء",
    "materials.ice": "الثلج",
    
    // Inventory
    "inventory.opening": "رصيد أول المدة",
    "inventory.received": "الوارد",
    "inventory.consumed": "المنصرف",
    "inventory.supplied": "مصرف للموقع",
    "inventory.closing": "رصيد آخر المدة",
    "inventory.variance": "العجز/الزيادة",
    
    // Plant Status
    "plantStatus.title": "حالة المحطة",
    "plantStatus.comment": "ملاحظة",
    "plantStatus.update": "تحديث الحالة",
    
    // Reports
    "reports.dailyReport": "تقرير يومي",
    "reports.monthlyReport": "تقرير شهري",
    "reports.projectReport": "تقرير المشروع",
    "reports.materialConsumption": "استهلاك المواد",
    "reports.pumpSplit": "مع/بدون مضخة",
    
    // Common
    "common.date": "التاريخ",
    "common.quantity": "الكمية",
    "common.unit": "الوحدة",
    "common.notes": "ملاحظات",
    "common.search": "بحث",
    "common.filter": "تصفية",
    "common.loading": "جاري التحميل...",
    "common.error": "خطأ",
    "common.success": "نجاح",
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en")

  useEffect(() => {
    const saved = localStorage.getItem("language") as Language | null
    if (saved) {
      setLanguage(saved)
    }
  }, [])

  const setLang = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem("language", lang)
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"
    document.documentElement.lang = lang
  }

  const t = (key: string) => {
    return translations[language][key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}