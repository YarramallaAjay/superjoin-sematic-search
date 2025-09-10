export const semanticDictionary: Record<string, Record<string, string[]>> = {
  metrics: {
    "Revenue": ["sales", "turnover", "topline", "gross income", "income", "revenue", "total sales", "net sales"],
    "Gross Profit": ["gross margin", "gp", "gross profit", "gross income", "margin"],
    "Net Profit": ["net income", "bottom line", "profit after tax", "np", "net profit", "profit"],
    "EBITDA": ["ebitda", "operating profit", "operational profit", "earnings"],
    "Cost": ["expense", "cost", "expenditure", "spending", "outgoing"],
    "Budget": ["budget", "allocated", "planned", "forecasted", "budgeted"]
  },
  dimensions: {
    "Customer": ["client", "account", "customer id", "buyer", "customer", "cust"],
    "Region": ["geography", "location", "area", "region", "territory", "zone"],
    "Product": ["product", "item", "sku", "product name", "service", "prod"],
    "Department": ["dept", "department", "division", "team", "unit"],
    "Channel": ["channel", "sales channel", "distribution", "outlet"]
  },
  time: {
    "Year": ["fy", "financial year", "year", "calendar year", "annual", "yearly"],
    "Quarter": ["q1", "q2", "q3", "q4", "quarter", "quarterly"],
    "Month": ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec", "month", "monthly"]
  },
  status: {
    "Open": ["open", "active", "pending", "in progress", "ongoing"],
    "Closed": ["closed", "completed", "resolved", "finished", "done"],
    "Draft": ["draft", "preliminary", "provisional", "initial"],
    "Final": ["final", "confirmed", "approved", "signed off"]
  },
  priority: {
    "High": ["high", "critical", "urgent", "priority 1", "top priority"],
    "Medium": ["medium", "normal", "standard", "priority 2", "moderate"],
    "Low": ["low", "minor", "low priority", "priority 3", "minimal"]
  }
};