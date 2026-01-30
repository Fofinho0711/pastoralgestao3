import { useState, useMemo } from 'react';
import { 
  Wallet, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Save,
  Download,
  Calendar,
  FileText,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  QrCode
} from 'lucide-react';
import { Expense, ExpenseType } from '../types';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import QRCodeScanner from './QRCodeScanner';

interface ExpenseManagementProps {
  expenses: Expense[];
  setExpenses: (expenses: Expense[]) => void;
  canEdit: boolean;
}

const expenseTypes: Record<ExpenseType, { name: string; color: string }> = {
  alimentacao: { name: 'Alimentação', color: '#14b8a6' },
  material: { name: 'Material', color: '#06b6d4' },
  evento: { name: 'Evento', color: '#8b5cf6' },
  transporte: { name: 'Transporte', color: '#f59e0b' },
  outros: { name: 'Outros', color: '#6b7280' },
};

export function ExpenseManagement({ expenses, setExpenses, canEdit }: ExpenseManagementProps) {
  const [showForm, setShowForm] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => format(new Date(), 'yyyy-MM'));
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    type: 'alimentacao' as ExpenseType,
    amount: '',
    description: '',
  });

  // Handler para quando o QR Code é lido com sucesso
  const handleQRCodeScan = (data: { description: string; amount: number; rawData: string }) => {
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      type: 'alimentacao',
      amount: data.amount > 0 ? data.amount.toString() : '',
      description: data.description,
    });
    setShowQRScanner(false);
    setShowForm(true);
  };

  const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
  const monthEnd = endOfMonth(monthStart);

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(e => isWithinInterval(parseISO(e.date), { start: monthStart, end: monthEnd }))
      .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  }, [expenses, selectedMonth]);

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const monthlyTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const expensesByType = useMemo(() => {
    const grouped = filteredExpenses.reduce((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([type, value]) => ({
      name: expenseTypes[type as ExpenseType]?.name || type,
      value,
      color: expenseTypes[type as ExpenseType]?.color || '#6b7280',
    }));
  }, [filteredExpenses]);

  const dailyExpenses = useMemo(() => {
    const grouped = filteredExpenses.reduce((acc, e) => {
      const day = format(parseISO(e.date), 'dd');
      acc[day] = (acc[day] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([day, total]) => ({ day, total }))
      .sort((a, b) => parseInt(a.day) - parseInt(b.day));
  }, [filteredExpenses]);

  const resetForm = () => {
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      type: 'alimentacao',
      amount: '',
      description: '',
    });
    setEditingExpense(null);
    setShowForm(false);
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      date: expense.date,
      type: expense.type,
      amount: expense.amount.toString(),
      description: expense.description,
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este gasto?')) {
      setExpenses(expenses.filter(e => e.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const expenseData = {
      ...formData,
      amount: parseFloat(formData.amount),
    };

    if (editingExpense) {
      setExpenses(expenses.map(exp => 
        exp.id === editingExpense.id 
          ? { ...exp, ...expenseData }
          : exp
      ));
    } else {
      const newExpense: Expense = {
        id: Date.now().toString(),
        ...expenseData,
        createdAt: new Date().toISOString(),
      };
      setExpenses([...expenses, newExpense]);
    }
    resetForm();
  };

  const exportToCSV = () => {
    const headers = ['Data', 'Tipo', 'Valor', 'Descrição'];
    const rows = filteredExpenses.map(e => [
      format(parseISO(e.date), 'dd/MM/yyyy'),
      expenseTypes[e.type]?.name || e.type,
      e.amount.toFixed(2).replace('.', ','),
      e.description,
    ]);

    const csv = [
      headers.join(';'),
      ...rows.map(r => r.join(';')),
      '',
      `Total;${monthlyTotal.toFixed(2).replace('.', ',')}`,
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gastos-${selectedMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const changeMonth = (delta: number) => {
    const current = parseISO(selectedMonth + '-01');
    const newMonth = new Date(current.getFullYear(), current.getMonth() + delta, 1);
    setSelectedMonth(format(newMonth, 'yyyy-MM'));
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Wallet className="w-7 h-7 text-emerald-500" />
            Controle de Gastos
          </h1>
          <p className="text-gray-500 mt-1">
            Gerencie as despesas da Pastoral
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportToCSV}
            disabled={filteredExpenses.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>
          {canEdit && (
            <>
              <button
                onClick={() => setShowQRScanner(true)}
                className="flex items-center gap-2 px-4 py-2.5 border-2 border-teal-500 text-teal-600 rounded-lg font-medium hover:bg-teal-50 transition-colors"
                title="Ler QR Code de nota fiscal"
              >
                <QrCode className="w-5 h-5" />
                <span className="hidden sm:inline">Ler QR Code</span>
              </button>
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white px-4 py-2.5 rounded-lg font-medium hover:from-teal-600 hover:to-emerald-700 transition-all shadow-lg shadow-teal-200"
              >
                <Plus className="w-5 h-5" />
                <span className="hidden sm:inline">Novo Gasto</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Month selector */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between">
          <button
            onClick={() => changeMonth(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="text-center">
            <p className="text-sm text-gray-500">Período</p>
            <p className="text-lg font-semibold text-gray-800 capitalize">
              {format(monthStart, 'MMMM yyyy', { locale: ptBR })}
            </p>
          </div>
          <button
            onClick={() => changeMonth(1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-100 p-3 rounded-lg">
              <Wallet className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total do Mês</p>
              <p className="text-2xl font-bold text-gray-800">
                R$ {monthlyTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-cyan-100 p-3 rounded-lg">
              <FileText className="w-6 h-6 text-cyan-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Lançamentos</p>
              <p className="text-2xl font-bold text-gray-800">{filteredExpenses.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-violet-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-violet-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Média por Gasto</p>
              <p className="text-2xl font-bold text-gray-800">
                R$ {filteredExpenses.length > 0 
                  ? (monthlyTotal / filteredExpenses.length).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                  : '0,00'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      {filteredExpenses.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Gastos por Tipo</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensesByType}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {expensesByType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) =>
                      `R$ ${Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    }
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Gastos por Dia</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyExpenses}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    formatter={(value) =>
                      `R$ ${Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    }
                    labelFormatter={(label) => `Dia ${label}`}
                  />
                  <Bar dataKey="total" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Expenses list */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Lançamentos do Mês</h2>
        </div>
        
        {paginatedExpenses.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr className="text-left text-sm text-gray-600">
                    <th className="px-4 py-3 font-medium">Data</th>
                    <th className="px-4 py-3 font-medium">Tipo</th>
                    <th className="px-4 py-3 font-medium hidden md:table-cell">Descrição</th>
                    <th className="px-4 py-3 font-medium text-right">Valor</th>
                    {canEdit && <th className="px-4 py-3 font-medium text-right">Ações</th>}
                  </tr>
                </thead>
                <tbody>
                  {paginatedExpenses.map(expense => (
                    <tr key={expense.id} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-800">
                            {format(parseISO(expense.date), 'dd/MM/yyyy')}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span 
                          className="px-2 py-1 rounded-full text-sm font-medium"
                          style={{ 
                            backgroundColor: `${expenseTypes[expense.type]?.color}20`,
                            color: expenseTypes[expense.type]?.color 
                          }}
                        >
                          {expenseTypes[expense.type]?.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-gray-600 max-w-xs truncate">
                        {expense.description}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-800">
                        R$ {expense.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      {canEdit && (
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEdit(expense)}
                              className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(expense.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  Mostrando {((currentPage - 1) * itemsPerPage) + 1} a {Math.min(currentPage * itemsPerPage, filteredExpenses.length)} de {filteredExpenses.length}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm text-gray-600">
                    Página {currentPage} de {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Wallet className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">Nenhum gasto registrado</p>
            <p className="text-sm mt-1">
              Clique em "Novo Gasto" para adicionar
            </p>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                {editingExpense ? 'Editar Gasto' : 'Novo Gasto'}
              </h2>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Gasto *
                </label>
                <select
                  required
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value as ExpenseType })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  {Object.entries(expenseTypes).map(([key, { name }]) => (
                    <option key={key} value={key}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor (R$) *
                </label>
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="0,00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição *
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                  rows={3}
                  placeholder="Descreva o gasto..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white px-4 py-2.5 rounded-lg font-medium hover:from-teal-600 hover:to-emerald-700 transition-all"
                >
                  <Save className="w-5 h-5" />
                  {editingExpense ? 'Salvar' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Scanner Modal */}
      <QRCodeScanner
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScanSuccess={handleQRCodeScan}
      />
    </div>
  );
}
