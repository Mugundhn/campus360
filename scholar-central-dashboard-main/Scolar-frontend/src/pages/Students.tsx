
import React from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Plus, Download, Upload, Search } from 'lucide-react';

const studentsData = [
  { id: "ST001", name: "Alex Johnson", grade: "Grade 10", section: "A", gender: "Male", contact: "+1 234-567-8901", parentName: "Robert Johnson" },
  { id: "ST002", name: "Maria Garcia", grade: "Grade 9", section: "B", gender: "Female", contact: "+1 234-567-8902", parentName: "Carlos Garcia" },
  { id: "ST003", name: "James Smith", grade: "Grade 11", section: "A", gender: "Male", contact: "+1 234-567-8903", parentName: "David Smith" },
  { id: "ST004", name: "Emma Wilson", grade: "Grade 10", section: "C", gender: "Female", contact: "+1 234-567-8904", parentName: "Thomas Wilson" },
  { id: "ST005", name: "Sophia Lee", grade: "Grade 9", section: "A", gender: "Female", contact: "+1 234-567-8905", parentName: "William Lee" },
  { id: "ST006", name: "Ethan Brown", grade: "Grade 12", section: "B", gender: "Male", contact: "+1 234-567-8906", parentName: "Michael Brown" },
  { id: "ST007", name: "Olivia Davis", grade: "Grade 11", section: "C", gender: "Female", contact: "+1 234-567-8907", parentName: "Richard Davis" },
  { id: "ST008", name: "Noah Martinez", grade: "Grade 10", section: "A", gender: "Male", contact: "+1 234-567-8908", parentName: "Joseph Martinez" },
];

const columns = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name' },
  { key: 'grade', header: 'Grade' },
  { key: 'section', header: 'Section' },
  { key: 'gender', header: 'Gender' },
  { key: 'contact', header: 'Contact' },
  { key: 'parentName', header: 'Parent Name' },
];

const Students = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">Students</h1>
                <p className="text-gray-500">Manage all student records</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Download size={16} className="mr-1" />
                  Export
                </Button>
                <Button variant="outline" size="sm">
                  <Upload size={16} className="mr-1" />
                  Import
                </Button>
                <Button size="sm">
                  <Plus size={16} className="mr-1" />
                  Add Student
                </Button>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                  <Search size={16} className="text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    className="bg-transparent border-none outline-none text-sm w-60"
                  />
                </div>
                <div className="flex gap-2">
                  <select className="text-sm border rounded-md px-2 py-1.5">
                    <option>All Grades</option>
                    <option>Grade 9</option>
                    <option>Grade 10</option>
                    <option>Grade 11</option>
                    <option>Grade 12</option>
                  </select>
                  <select className="text-sm border rounded-md px-2 py-1.5">
                    <option>All Sections</option>
                    <option>Section A</option>
                    <option>Section B</option>
                    <option>Section C</option>
                  </select>
                </div>
              </div>
              
              <DataTable columns={columns} data={studentsData} />
            </div>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Students;
