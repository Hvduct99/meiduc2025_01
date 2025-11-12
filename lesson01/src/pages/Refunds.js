import React, { useState, useEffect } from 'react';
import { returnsAPI } from '../services/api';
import ReturnRequestModal from '../components/ReturnRequestModal';
import ProcessRefundModal from '../components/ProcessRefundModal';

const Refunds = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    loadReturnRequests();
  }, [filterStatus]);

  const loadReturnRequests = async () => {
    setLoading(true);
    try {
      const response = await returnsAPI.getReturnRequests({ status: filterStatus });
      setRequests(response.data);
    } catch (error) {
      console.error('Error loading return requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetailsModal = (request) => {
    setSelectedRequest(request);
    setIsDetailsModalOpen(true);
  };

  const handleOpenRefundModal = (request) => {
    setSelectedRequest(request);
    setIsRefundModalOpen(true);
  };

  const handleUpdateRequestStatus = async (requestId, newStatus) => {
    try {
      await returnsAPI.updateReturnRequestStatus(requestId, newStatus);
      loadReturnRequests();
      setIsDetailsModalOpen(false);
      alert(`Request #${requestId} has been updated to ${newStatus}.`);
    } catch (error) {
      console.error('Error updating request status:', error);
      alert('Failed to update status.');
    }
  };

  const handleConfirmRefund = async (requestId, refundData) => {
    try {
      await returnsAPI.processRefund(requestId, refundData);
      loadReturnRequests();
      setIsRefundModalOpen(false);
      alert(`Refund for request #${requestId} has been processed.`);
    } catch (error) {
      console.error('Error processing refund:', error);
      alert('Failed to process refund.');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: 'bg-yellow-100 text-yellow-800',
      Approved: 'bg-blue-100 text-blue-800',
      'Awaiting Refund': 'bg-cyan-100 text-cyan-800',
      Rejected: 'bg-red-100 text-red-800',
      Completed: 'bg-green-100 text-green-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Return & Refund Requests</h1>
        <div>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Awaiting Refund">Awaiting Refund</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="bg-white shadow-lg overflow-hidden sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request ID</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="6" className="text-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900 mx-auto"></div></td></tr>
            ) : requests.length > 0 ? (
              requests.map((req) => (
                <tr key={req.request_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{req.request_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{req.order_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.customer_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(req.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(req.status)}`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    {req.status === 'Awaiting Refund' && (
                      <button onClick={() => handleOpenRefundModal(req)} className="text-green-600 hover:text-green-900">Process Refund</button>
                    )}
                    <button onClick={() => handleOpenDetailsModal(req)} className="text-indigo-600 hover:text-indigo-900">View Details</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" className="text-center py-12 text-gray-500">No return requests found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <ReturnRequestModal 
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        request={selectedRequest}
        onUpdateRequestStatus={handleUpdateRequestStatus}
      />

      <ProcessRefundModal 
        isOpen={isRefundModalOpen}
        onClose={() => setIsRefundModalOpen(false)}
        request={selectedRequest}
        onConfirmRefund={handleConfirmRefund}
      />
    </div>
  );
};

export default Refunds;