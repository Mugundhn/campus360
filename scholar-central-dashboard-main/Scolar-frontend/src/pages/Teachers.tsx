
import React from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Plus, Search } from 'lucide-react';

const teachersData = [
  { id: "TCH001", name: "Dr. Sarah Williams", department: "Science", subject: "Physics", contact: "+1 234-567-8910", email: "sarah.williams@campus360.edu", experience: "8 years" },
  { id: "TCH002", name: "Prof. Robert Chen", department: "Mathematics", subject: "Calculus", contact: "+1 234-567-8911", email: "robert.chen@campus360.edu", experience: "12 years" },
  { id: "TCH003", name: "Mrs. Emily Thompson", department: "English", subject: "Literature", contact: "+1 234-567-8912", email: "emily.thompson@campus360.edu", experience: "6 years" },
  { id: "TCH004", name: "Mr. David Rodriguez", department: "History", subject: "World History", contact: "+1 234-567-8913", email: "david.rodriguez@campus360.edu", experience: "9 years" },
  { id: "TCH005", name: "Dr. Lisa Kumar", department: "Science", subject: "Chemistry", contact: "+1 234-567-8914", email: "lisa.kumar@campus360.edu", experience: "10 years" },
  { id: "TCH006", name: "Prof. Michael Clark", department: "Mathematics", subject: "Statistics", contact: "+1 234-567-8915", email: "michael.clark@campus360.edu", experience: "7 years" },
];

const columns = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name' },
  { key: 'department', header: 'Department' },
  { key: 'subject', header: 'Subject' },
  { key: 'contact', header: 'Contact' },
  { key: 'email', header: 'Email' },
  { key: 'experience', header: 'Experience' },
];

const Teachers = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Teachers</h1>
                <p className="text-gray-500">Manage all teaching staff</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm">
                  <Plus size={16} className="mr-1" />
                  Add Teacher
                </Button>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                  <Search size={16} className="text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search teachers..."
                    className="bg-transparent border-none outline-none text-sm w-60"
                  />
                </div>
                <div className="flex gap-2">
                  <select className="text-sm border rounded-md px-2 py-1.5">
                    <option>All Departments</option>
                    <option>Science</option>
                    <option>Mathematics</option>
                    <option>English</option>
                    <option>History</option>
                  </select>
                </div>
              </div>
              
              <DataTable columns={columns} data={teachersData} />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Teachers;
