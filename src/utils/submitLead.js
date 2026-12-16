// src/utils/submitLead.js
// GST landing page -> CRM  (spec: sir ka payload, GST/IEC/FSSAI format)

const CRM_URL = "https://legalpapers.konceptsoftwaresolutions.com/leadRoutes";
const P = "ctl00$ContentPlaceHolder1$";

// Landing page ki state list (ab sirf address line mein jaati hai)
export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

// Landing dropdown -> CRM wali values (sir ke examples ke hisaab se)
const CONSTITUTION_MAP = {
  "Sole Proprietorship": "Proprietorship",
  "LLP Firm": "LLP",
  "Limited": "Limited",
  "OPC/Pvt Ltd": "Pvt Ltd",
  "Partnership": "Partnership",
  "Others": "Others",
};

const ACTIVITY_MAP = {
  Trading: "Trader",
  Manufacturing: "Manufacturer",
  Services: "Service",
  Other: "Other",
};

const LEAD_SOURCE = "gst-landing.vercel.app"; // final domain sir ko bhejna hai

export async function submitLeadToCrm(form) {
  const name = form.name.trim();

  const payload = {
    [`${P}txtBusinesEntity`]: name, // business name nahi hai to applicant name
    [`${P}txtemail`]: form.email.trim(),
    [`${P}txtphone`]: form.phone, // sirf 10 digit
    [`${P}ddlApplicationType`]: "New Registration",
    [`${P}ddlConstitution`]: CONSTITUTION_MAP[form.businessType] || "",
    [`${P}ddlBsinessActivity`]: ACTIVITY_MAP[form.natureOfBusiness] || "",
    [`${P}txtaddress`]: [form.address.trim(), form.state].filter(Boolean).join(", "),
    [`${P}txtPanNo`]: form.pan || "",
    [`${P}txtdescriptionbusiness`]: `Applicant: ${name} | Composition seller: ${
      form.compositionSeller || "Not specified"
    }`,
    serviceCategory: "gstReg",
    leadSource: LEAD_SOURCE,
    // NOTE: txtDate nahi bhejna (CRM mein wo business start date hai)
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(CRM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(payload).toString(),
      signal: controller.signal,
    });

    const text = await res.text();

    if (res.ok) return { ok: true };

    console.error("CRM rejected lead:", res.status, text);
    return { ok: false, status: res.status, error: text };
  } catch (err) {
    console.error("CRM request failed:", err);
    return { ok: false, timeout: err.name === "AbortError", error: err };
  } finally {
    clearTimeout(timer);
  }
}