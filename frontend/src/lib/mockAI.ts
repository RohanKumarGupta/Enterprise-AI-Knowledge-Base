// Mock AI responses for demo purposes when backend is not running
export const mockAIResponse = (query: string): string => {
  const lowerQuery = query.toLowerCase()
  
  // Smart response based on query content
  if (lowerQuery.includes('hello') || lowerQuery.includes('hi')) {
    return "Hello! I'm your AI assistant. I can help you find information from your company's documents, answer questions about policies, and assist with various tasks. What would you like to know today?"
  }
  
  if (lowerQuery.includes('document') || lowerQuery.includes('file')) {
    return "I can help you manage and find documents. You can upload files in the Documents section, search through existing documents, or ask me specific questions about document content. Is there a particular document you're looking for?"
  }
  
  if (lowerQuery.includes('analytics') || lowerQuery.includes('data') || lowerQuery.includes('report')) {
    return "The Analytics Dashboard provides comprehensive insights into your organization's usage patterns. You can view user activity, document statistics, and performance metrics. The dashboard shows real-time data with interactive charts and filters for different time ranges."
  }
  
  if (lowerQuery.includes('user') || lowerQuery.includes('employee') || lowerQuery.includes('team')) {
    return "The User Management system allows administrators to manage user accounts, roles, and permissions. You can add new users, assign roles, manage access levels, and monitor user activity. Currently, there are users with different permission levels including Super Admin, Admin, Manager, Employee, and Viewer roles."
  }
  
  if (lowerQuery.includes('help') || lowerQuery.includes('how to')) {
    return "I'm here to help! Here are some things I can assist with:\n\n• Finding specific information in your documents\n• Answering questions about company policies\n• Helping with document management\n• Explaining analytics and reports\n• Guiding you through the application features\n\nJust ask me anything, and I'll do my best to help!"
  }
  
  if (lowerQuery.includes('policy') || lowerQuery.includes('rule') || lowerQuery.includes('guideline')) {
    return "I can help you find information about company policies and guidelines. Based on your documents, I can provide specific details about remote work policies, code of conduct, security procedures, and other organizational guidelines. What specific policy would you like to know about?"
  }
  
  if (lowerQuery.includes('security') || lowerQuery.includes('password') || lowerQuery.includes('access')) {
    return "Security is important for your organization. The system includes role-based access control, user authentication, and secure document management. Users have different permission levels, and sensitive information is protected through proper access controls. For specific security policies, please check your security documentation."
  }
  
  // Default intelligent responses
  const responses = [
    "Based on your question, I can help you find relevant information in your company's knowledge base. I've analyzed your documents and can provide specific insights to address your needs.",
    
    "That's a great question! I can search through your uploaded documents to provide you with accurate information. The system contains various resources that should help answer your query.",
    
    "I understand you're looking for information about " + query + ". Let me help you find the most relevant details from your company's documents and knowledge base.",
    
    "I can assist you with that! The system has comprehensive information on various topics. I'll search through the available resources to provide you with the most accurate and helpful response.",
    
    "Based on the available information, I can provide insights related to " + query + ". The knowledge base contains relevant documents that should address your question effectively."
  ]
  
  return responses[Math.floor(Math.random() * responses.length)]
}

export const mockCitations = [
  {
    documentId: 1,
    title: "Employee Handbook 2024",
    pageNumber: 15,
    section: "Remote Work Policy",
    confidence: 0.95
  },
  {
    documentId: 2,
    title: "Company Policies and Procedures",
    pageNumber: 8,
    section: "Code of Conduct",
    confidence: 0.87
  }
]
