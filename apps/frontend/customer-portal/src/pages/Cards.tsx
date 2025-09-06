import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Plus,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  MoreVertical,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import {
  mockCards,
  getCardStatusText,
  getCardTypeText,
  getTransactionStatusColor,
} from "../data/mockData";

interface Card {
  id: string;
  cardNumber: string;
  maskedCardNumber: string;
  status: "active" | "blocked" | "expired" | "pending";
  balance: number;
  dailyLimit: number;
  monthlyLimit: number;
  type: "fuel" | "fleet" | "premium";
  expiryDate: string;
  assignedTo: string;
  vehicleNumber?: string;
  lastTransaction?: {
    date: string;
    amount: number;
    location: string;
  };
}

const Cards: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState<Card[]>([]);
  const [showFullNumbers, setShowFullNumbers] = useState<{
    [key: string]: boolean;
  }>({});

  useEffect(() => {
    // Use mock data
    setTimeout(() => {
      setCards(mockCards);
      setLoading(false);
    }, 500);
  }, []);

  const toggleCardNumberVisibility = (cardId: string) => {
    setShowFullNumbers((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  };

  const getStatusColor = (status: Card["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "blocked":
        return "bg-red-100 text-red-800";
      case "expired":
        return "bg-gray-100 text-gray-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: Card["status"]) => {
    switch (status) {
      case "active":
        return "Active";
      case "blocked":
        return "Blocked";
      case "expired":
        return "Expired";
      case "pending":
        return "Pending";
      default:
        return "Unknown";
    }
  };

  const getCardTypeText = (type: Card["type"]) => {
    switch (type) {
      case "fuel":
        return "Fuel Card";
      case "fleet":
        return "Fleet Card";
      case "premium":
        return "Premium Card";
      default:
        return "Card";
    }
  };

  const getCardTypeIcon = (status: Card["status"]) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "blocked":
        return <Lock className="h-5 w-5 text-red-600" />;
      case "expired":
        return <AlertTriangle className="h-5 w-5 text-gray-600" />;
      case "pending":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      default:
        return <CreditCard className="h-5 w-5 text-blue-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <CreditCard className="h-8 w-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">My Cards</h1>
        </div>
        <button className="flex items-center space-x-2  px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="h-5 w-5" />
          <span>Request New Card</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2 ">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-xl font-bold text-green-600">
                {cards.filter((c) => c.status === "active").length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2 ">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <Lock className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Blocked</p>
              <p className="text-xl font-bold text-red-600">
                {cards.filter((c) => c.status === "blocked").length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2 ">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Balance</p>
              <p className="text-xl font-bold text-blue-600">
                $
                {cards
                  .reduce((sum, card) => sum + card.balance, 0)
                  .toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border">
          <div className="flex items-center space-x-2 ">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-xl font-bold text-yellow-600">
                {cards.filter((c) => c.status === "pending").length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.id}
            className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow"
          >
            {/* Card Header */}
            <div className="p-6 pb-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2 ">
                  {getCardTypeIcon(card.status)}
                  <h3 className="text-lg font-semibold text-gray-900">
                    {getCardTypeText(card.type)}
                  </h3>
                </div>
                <div className="flex items-center space-x-2 ">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(card.status)}`}
                  >
                    {getStatusText(card.status)}
                  </span>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Card Number */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Card Number</p>
                  <button
                    onClick={() => toggleCardNumberVisibility(card.id)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showFullNumbers[card.id] ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="font-mono text-lg tracking-wider">
                  {showFullNumbers[card.id]
                    ? card.cardNumber.replace(/(.{4})/g, "$1 ").trim()
                    : card.maskedCardNumber}
                </p>
              </div>

              {/* Balance */}
              <div className="mb-4">
                <p className="text-sm text-gray-600">Balance</p>
                <p className="text-2xl font-bold text-green-600">
                  ${card.balance.toLocaleString()}
                </p>
              </div>

              {/* Card Info */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Assigned to:</span>
                  <span className="font-medium">{card.assignedTo}</span>
                </div>
                {card.vehicleNumber && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Vehicle:</span>
                    <span className="font-medium font-mono">
                      {card.vehicleNumber}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Expires:</span>
                  <span className="font-medium">{card.expiryDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Daily Limit:</span>
                  <span className="font-medium">
                    ${card.dailyLimit.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Last Transaction */}
              {card.lastTransaction && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-700 mb-1">
                    Last Transaction
                  </p>
                  <div className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-medium">
                        ${card.lastTransaction.amount.toLocaleString()}
                      </p>
                      <p className="text-gray-600 text-xs">
                        {card.lastTransaction.location}
                      </p>
                    </div>
                    <span className="text-gray-500 text-xs">
                      {card.lastTransaction.date}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Card Actions */}
            <div className="px-6 pb-6">
              <div className="flex space-x-2 ">
                <button className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                  Details
                </button>
                {card.status === "active" ? (
                  <button className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
                    Block Card
                  </button>
                ) : card.status === "blocked" ? (
                  <button className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                    Activate
                  </button>
                ) : (
                  <button className="flex-1 px-3 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed text-sm font-medium">
                    {getStatusText(card.status)}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {cards.length === 0 && (
        <div className="text-center py-12">
          <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No cards found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by requesting your first card
          </p>
          <div className="mt-6">
            <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 ml-2" />
              Request New Card
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cards;
