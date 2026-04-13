// ============================================================
// Form Components — Contact, newsletter, login, multi-step, booking, feedback
// ============================================================

import type { ComponentDefinition, NodeMap } from "./_helpers"
import { uid, N, FONT, FONT_HEADING, mkNode, SECTION_RESPONSIVE, HEADING_RESPONSIVE, GRID_RESPONSIVE_3COL, GRID_RESPONSIVE_2COL } from "./_helpers"

// ============================================================
// 1. Contact Form
// ============================================================

const formContact: ComponentDefinition = {
  id: "comp-form-contact",
  name: "Contact Form",
  category: "forms",
  description: "Contact form with name, email, and message fields",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), fId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Contact Form"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, fId], {
        display: "flex", flexDirection: "column", maxWidth: "640px", width: "100%",
        gap: "32px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Get in Touch", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "18px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "480px",
      }, { text: "Have a question or want to work together? Fill out the form below and we'll get back to you.", animation: "slide-up", animationDelay: "100ms" }),

      [fId]: mkNode(fId, "form", cId, [], {
        width: "100%",
      }, {
        formLayout: "stacked",
        formFields: [
          { id: "name", type: "text", label: "Name", placeholder: "Your name", required: true },
          { id: "email", type: "email", label: "Email", placeholder: "your@email.com", required: true },
          { id: "message", type: "textarea", label: "Message", placeholder: "Tell us more...", required: false },
        ],
        submitText: "Send Message",
        successMessage: "Thank you! We'll get back to you soon.",
        animation: "slide-up", animationDelay: "200ms",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 2. Newsletter Signup
// ============================================================

const formNewsletterSignup: ComponentDefinition = {
  id: "comp-form-newsletter",
  name: "Newsletter Signup",
  category: "forms",
  description: "Newsletter signup with inline email input and subscribe button",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid(), fId = uid(), noteId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Newsletter"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, fId, noteId], {
        display: "flex", flexDirection: "column", maxWidth: "520px", width: "100%",
        gap: "20px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "32px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center", lineHeight: "1.2",
      }, { text: "Stay in the loop", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "Subscribe to our newsletter for the latest updates and insights.", animation: "slide-up", animationDelay: "100ms" }),

      [fId]: mkNode(fId, "form", cId, [], {
        width: "100%",
      }, {
        formLayout: "inline",
        formFields: [
          { id: "email", type: "email", label: "", placeholder: "Enter your email", required: true },
        ],
        submitText: "Subscribe",
        successMessage: "You're subscribed! Check your inbox.",
        animation: "slide-up", animationDelay: "200ms",
      }),

      [noteId]: mkNode(noteId, "text", cId, [], {
        fontSize: "12px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "We respect your privacy. Unsubscribe at any time.", animation: "slide-up", animationDelay: "300ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = {
      tablet: { fontSize: "28px" },
      mobile: { fontSize: "24px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 3. Login Form
// ============================================================

const formLogin: ComponentDefinition = {
  id: "comp-form-login",
  name: "Login Form",
  category: "forms",
  description: "Login card with email, password, and action links",
  build: () => {
    const sId = uid(), cId = uid(), cardId = uid(), headId = uid()
    const fId = uid(), linksRow = uid(), forgotId = uid(), createId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Login"),

      [cId]: mkNode(cId, "container", sId, [cardId], {
        display: "flex", flexDirection: "column", maxWidth: "440px", width: "100%",
        alignItems: "center",
      }),

      [cardId]: mkNode(cardId, "flex", cId, [headId, fId, linksRow], {
        display: "flex", flexDirection: "column", gap: "24px", width: "100%",
        paddingTop: "40px", paddingBottom: "40px", paddingLeft: "32px", paddingRight: "32px",
        backgroundColor: N.bg, borderRadius: "16px",
        boxShadow: N.cardShadowLg, borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      }, { animation: "slide-up" }),

      [headId]: mkNode(headId, "heading", cardId, [], {
        fontSize: "28px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Sign In", level: "h2", animation: "slide-up", animationDelay: "100ms" }),

      [fId]: mkNode(fId, "form", cardId, [], {
        width: "100%",
      }, {
        formLayout: "stacked",
        formFields: [
          { id: "email", type: "email", label: "Email", placeholder: "your@email.com", required: true },
          { id: "password", type: "text", label: "Password", placeholder: "Enter your password", required: true },
        ],
        submitText: "Sign In",
        animation: "slide-up", animationDelay: "200ms",
      }),

      [linksRow]: mkNode(linksRow, "flex", cardId, [forgotId, createId], {
        display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%",
      }),

      [forgotId]: mkNode(forgotId, "text", linksRow, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT, color: N.primary,
        cursor: "pointer",
      }, { text: "Forgot password?" }),

      [createId]: mkNode(createId, "text", linksRow, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT, color: N.primary,
        cursor: "pointer",
      }, { text: "Create account" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[cardId].responsiveStyles = {
      mobile: { paddingLeft: "20px", paddingRight: "20px", paddingTop: "32px", paddingBottom: "32px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 4. Multi-Step Form
// ============================================================

const formMultiStep: ComponentDefinition = {
  id: "comp-form-multistep",
  name: "Multi-Step Form",
  category: "forms",
  description: "Multi-step form with step indicators and form content area",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), stepsRow = uid()
    const s1Wrap = uid(), s1Circle = uid(), s1Num = uid(), s1Label = uid()
    const line1 = uid()
    const s2Wrap = uid(), s2Circle = uid(), s2Num = uid(), s2Label = uid()
    const line2 = uid()
    const s3Wrap = uid(), s3Circle = uid(), s3Num = uid(), s3Label = uid()
    const formArea = uid(), fId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Multi-Step Form"),

      [cId]: mkNode(cId, "container", sId, [headId, stepsRow, formArea], {
        display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%",
        gap: "48px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Complete Your Profile", level: "h2", animation: "slide-up" }),

      // Step indicators row
      [stepsRow]: mkNode(stepsRow, "flex", cId, [s1Wrap, line1, s2Wrap, line2, s3Wrap], {
        display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center",
        gap: "0px", width: "100%", maxWidth: "480px",
      }, { animation: "slide-up", animationDelay: "100ms" }),

      // Step 1 — active
      [s1Wrap]: mkNode(s1Wrap, "flex", stepsRow, [s1Circle, s1Label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
      }),
      [s1Circle]: mkNode(s1Circle, "flex", s1Wrap, [s1Num], {
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "40px", height: "40px", borderRadius: "50%",
        backgroundColor: N.primary, color: N.textLight,
      }),
      [s1Num]: mkNode(s1Num, "text", s1Circle, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT, color: N.textLight,
      }, { text: "1" }),
      [s1Label]: mkNode(s1Label, "text", s1Wrap, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT, color: N.text,
      }, { text: "Details" }),

      // Line 1
      [line1]: mkNode(line1, "divider", stepsRow, [], {
        width: "80px", flex: "1",
      }, { dividerStyle: "solid" }),

      // Step 2 — inactive
      [s2Wrap]: mkNode(s2Wrap, "flex", stepsRow, [s2Circle, s2Label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
      }),
      [s2Circle]: mkNode(s2Circle, "flex", s2Wrap, [s2Num], {
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "40px", height: "40px", borderRadius: "50%",
        backgroundColor: N.border, color: N.textMuted,
      }),
      [s2Num]: mkNode(s2Num, "text", s2Circle, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT, color: N.textMuted,
      }, { text: "2" }),
      [s2Label]: mkNode(s2Label, "text", s2Wrap, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
      }, { text: "Preferences" }),

      // Line 2
      [line2]: mkNode(line2, "divider", stepsRow, [], {
        width: "80px", flex: "1",
      }, { dividerStyle: "solid" }),

      // Step 3 — inactive
      [s3Wrap]: mkNode(s3Wrap, "flex", stepsRow, [s3Circle, s3Label], {
        display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
      }),
      [s3Circle]: mkNode(s3Circle, "flex", s3Wrap, [s3Num], {
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "40px", height: "40px", borderRadius: "50%",
        backgroundColor: N.border, color: N.textMuted,
      }),
      [s3Num]: mkNode(s3Num, "text", s3Circle, [], {
        fontSize: "14px", fontWeight: "600", fontFamily: FONT, color: N.textMuted,
      }, { text: "3" }),
      [s3Label]: mkNode(s3Label, "text", s3Wrap, [], {
        fontSize: "13px", fontWeight: "500", fontFamily: FONT, color: N.textMuted,
      }, { text: "Confirm" }),

      // Form content area
      [formArea]: mkNode(formArea, "flex", cId, [fId], {
        display: "flex", flexDirection: "column", width: "100%",
        paddingTop: "32px", paddingBottom: "32px", paddingLeft: "32px", paddingRight: "32px",
        backgroundColor: N.bgAlt, borderRadius: "12px",
        borderWidth: "1px", borderStyle: "solid", borderColor: N.borderLight,
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [fId]: mkNode(fId, "form", formArea, [], {
        width: "100%",
      }, {
        formLayout: "stacked",
        formFields: [
          { id: "fullname", type: "text", label: "Full Name", placeholder: "Your full name", required: true, formStep: 0 },
          { id: "email", type: "email", label: "Email Address", placeholder: "your@email.com", required: true, formStep: 0 },
          { id: "phone", type: "text", label: "Phone Number", placeholder: "+1 (555) 000-0000", required: false, formStep: 0 },
          { id: "interests", type: "select", label: "Area of Interest", placeholder: "Select your interest", required: true, formStep: 1, options: ["Design", "Development", "Marketing", "Other"] },
          { id: "experience", type: "select", label: "Experience Level", placeholder: "Select your level", required: true, formStep: 1, options: ["Beginner", "Intermediate", "Advanced"] },
          { id: "newsletter", type: "checkbox", label: "Subscribe", placeholder: "Send me updates and newsletters", required: false, formStep: 1 },
          { id: "bio", type: "textarea", label: "About You", placeholder: "Tell us a bit about yourself...", required: false, formStep: 2 },
          { id: "terms", type: "checkbox", label: "Terms", placeholder: "I agree to the terms and conditions", required: true, formStep: 2 },
        ],
        submitText: "Submit",
        formStepLabels: ["Details", "Preferences", "Confirm"],
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[stepsRow].responsiveStyles = {
      mobile: { gap: "0px" },
    }
    nodes[formArea].responsiveStyles = {
      mobile: { paddingLeft: "20px", paddingRight: "20px" },
    }

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 5. Booking Form
// ============================================================

const formBooking: ComponentDefinition = {
  id: "comp-form-booking",
  name: "Booking Form",
  category: "forms",
  description: "Booking form with 2-column layout for scheduling",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid()
    const gridId = uid(), leftForm = uid(), rightForm = uid(), btnId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bg, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Booking Form"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, gridId, btnId], {
        display: "flex", flexDirection: "column", maxWidth: "800px", width: "100%",
        gap: "36px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "Book an Appointment", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center", maxWidth: "560px",
      }, { text: "Choose a convenient date and time, and we'll confirm your booking.", animation: "slide-up", animationDelay: "100ms" }),

      [gridId]: mkNode(gridId, "grid", cId, [leftForm, rightForm], {
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", width: "100%",
      }),

      [leftForm]: mkNode(leftForm, "form", gridId, [], {
        width: "100%",
      }, {
        formLayout: "stacked",
        formFields: [
          { id: "name", type: "text", label: "Full Name", placeholder: "Your name", required: true },
          { id: "email", type: "email", label: "Email", placeholder: "your@email.com", required: true },
          { id: "phone", type: "text", label: "Phone", placeholder: "+1 (555) 000-0000", required: false },
        ],
        submitText: "",
        animation: "slide-up", animationDelay: "200ms",
      }),

      [rightForm]: mkNode(rightForm, "form", gridId, [], {
        width: "100%",
      }, {
        formLayout: "stacked",
        formFields: [
          { id: "date", type: "text", label: "Preferred Date", placeholder: "MM/DD/YYYY", required: true },
          { id: "time", type: "text", label: "Preferred Time", placeholder: "e.g. 2:00 PM", required: true },
          { id: "notes", type: "textarea", label: "Notes", placeholder: "Anything we should know?", required: false },
        ],
        submitText: "",
        animation: "slide-up", animationDelay: "300ms",
      }),

      [btnId]: mkNode(btnId, "button", cId, [], {
        fontSize: "14px", fontWeight: "500", fontFamily: FONT,
        backgroundColor: N.text, color: N.textLight, borderRadius: "8px",
        whiteSpace: "nowrap",
      }, { text: "Book Now", variant: "primary", size: "md", animation: "slide-up", animationDelay: "400ms" }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2
    nodes[gridId].responsiveStyles = GRID_RESPONSIVE_2COL

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// 6. Feedback Form
// ============================================================

const formFeedback: ComponentDefinition = {
  id: "comp-form-feedback",
  name: "Feedback Form",
  category: "forms",
  description: "Feedback section with star rating and comment field",
  build: () => {
    const sId = uid(), cId = uid(), headId = uid(), descId = uid()
    const starsRow = uid()
    const star1 = uid(), star2 = uid(), star3 = uid(), star4 = uid(), star5 = uid()
    const fId = uid()

    const nodes: NodeMap = {
      [sId]: mkNode(sId, "section", null, [cId], {
        backgroundColor: N.bgAlt, paddingTop: "80px", paddingBottom: "80px",
        paddingLeft: "24px", paddingRight: "24px",
        display: "flex", flexDirection: "column", alignItems: "center", width: "100%",
        position: "relative", overflow: "hidden",
      }, {}, "Feedback"),

      [cId]: mkNode(cId, "container", sId, [headId, descId, starsRow, fId], {
        display: "flex", flexDirection: "column", maxWidth: "560px", width: "100%",
        gap: "24px", alignItems: "center",
      }),

      [headId]: mkNode(headId, "heading", cId, [], {
        fontSize: "36px", fontWeight: "700", fontFamily: FONT_HEADING, color: N.text,
        textAlign: "center",
      }, { text: "How are we doing?", level: "h2", animation: "slide-up" }),

      [descId]: mkNode(descId, "text", cId, [], {
        fontSize: "16px", fontWeight: "400", fontFamily: FONT, color: N.textMuted,
        textAlign: "center",
      }, { text: "Your feedback helps us improve. Rate your experience and leave a comment.", animation: "slide-up", animationDelay: "100ms" }),

      [starsRow]: mkNode(starsRow, "flex", cId, [star1, star2, star3, star4, star5], {
        display: "flex", flexDirection: "row", gap: "8px", alignItems: "center",
        justifyContent: "center",
      }, { animation: "slide-up", animationDelay: "200ms" }),

      [star1]: mkNode(star1, "icon", starsRow, [], { color: N.primary }, { iconName: "star", iconSize: 32 }),
      [star2]: mkNode(star2, "icon", starsRow, [], { color: N.primary }, { iconName: "star", iconSize: 32 }),
      [star3]: mkNode(star3, "icon", starsRow, [], { color: N.primary }, { iconName: "star", iconSize: 32 }),
      [star4]: mkNode(star4, "icon", starsRow, [], { color: N.border }, { iconName: "star", iconSize: 32 }),
      [star5]: mkNode(star5, "icon", starsRow, [], { color: N.border }, { iconName: "star", iconSize: 32 }),

      [fId]: mkNode(fId, "form", cId, [], {
        width: "100%",
      }, {
        formLayout: "stacked",
        formFields: [
          { id: "comments", type: "textarea", label: "Comments", placeholder: "Tell us what you think...", required: false },
        ],
        submitText: "Submit Feedback",
        successMessage: "Thank you for your feedback!",
        animation: "slide-up", animationDelay: "300ms",
      }),
    }

    nodes[sId].responsiveStyles = SECTION_RESPONSIVE
    nodes[headId].responsiveStyles = HEADING_RESPONSIVE.h2

    return { nodes, rootNodeIds: [sId] }
  },
}

// ============================================================
// Registry
// ============================================================

export const formsComponents: ComponentDefinition[] = [
  formContact,
  formNewsletterSignup,
  formLogin,
  formMultiStep,
  formBooking,
  formFeedback,
]
