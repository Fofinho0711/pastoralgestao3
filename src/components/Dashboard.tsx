import { Baby, Wallet, Calendar, TrendingUp, Users, Heart, ArrowRight } from 'lucide-react';
import { Child, Expense, Event } from '../types';
import { format, isThisMonth, parseISO, isAfter, startOfToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface DashboardProps {
  children: Child[];
  expenses: Expense[];
  events: Event[];
  onNavigate: (page: 'children' | 'expenses' | 'calendar') => void;
}

export function Dashboard({ children, expenses, events, onNavigate }: DashboardProps) {
  const today = startOfToday();
  
  // Stats
  const totalChildren = children.length;
  const monthlyExpenses = expenses
    .filter(e => isThisMonth(parseISO(e.date)))
    .reduce((sum, e) => sum + e.amount, 0);
  
  const upcomingEvents = events
    .filter(e => isAfter(parseISO(e.date), today) || format(parseISO(e.date), 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd'))
    .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime())
    .slice(0, 5);

  const communities = [...new Set(children.map(c => c.community))].length;

  // Expense chart data
  const expenseTypes: Record<string, { name: string; color: string }> = {
    alimentacao: { name: 'Alimentação', color: '#14b8a6' },
    material: { name: 'Material', color: '#06b6d4' },
    evento: { name: 'Evento', color: '#8b5cf6' },
    transporte: { name: 'Transporte', color: '#f59e0b' },
    outros: { name: 'Outros', color: '#6b7280' },
  };

  const monthlyExpensesByType = expenses
    .filter(e => isThisMonth(parseISO(e.date)))
    .reduce((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);

  const chartData = Object.entries(monthlyExpensesByType).map(([type, value]) => ({
    name: expenseTypes[type]?.name || type,
    value,
    color: expenseTypes[type]?.color || '#6b7280',
  }));

  const recentChildren = children.slice(-5).reverse();

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-xl">
            <Heart className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Bem-vindo à Pastoral da Criança</h1>
            <p className="text-teal-100 mt-1">
              Acompanhe as crianças, eventos e gastos da sua comunidade
            </p>
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('children')}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left group"
        >
          <div className="flex items-center justify-between">
            <div className="bg-teal-100 p-3 rounded-lg">
              <Baby className="w-6 h-6 text-teal-600" />
            </div>
            <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-teal-500 transition-colors" />
          </div>
          <p className="text-3xl font-bold text-gray-800 mt-4">{totalChildren}</p>
          <p className="text-gray-500 text-sm">Crianças cadastradas</p>
        </button>

        <button
          onClick={() => onNavigate('children')}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left group"
        >
          <div className="flex items-center justify-between">
            <div className="bg-cyan-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-cyan-600" />
            </div>
            <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-cyan-500 transition-colors" />
          </div>
          <p className="text-3xl font-bold text-gray-800 mt-4">{communities}</p>
          <p className="text-gray-500 text-sm">Comunidades atendidas</p>
        </button>

        <button
          onClick={() => onNavigate('expenses')}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left group"
        >
          <div className="flex items-center justify-between">
            <div className="bg-emerald-100 p-3 rounded-lg">
              <Wallet className="w-6 h-6 text-emerald-600" />
            </div>
            <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-emerald-500 transition-colors" />
          </div>
          <p className="text-3xl font-bold text-gray-800 mt-4">
            R$ {monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-gray-500 text-sm">Gastos este mês</p>
        </button>

        <button
          onClick={() => onNavigate('calendar')}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-left group"
        >
          <div className="flex items-center justify-between">
            <div className="bg-violet-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-violet-600" />
            </div>
            <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-violet-500 transition-colors" />
          </div>
          <p className="text-3xl font-bold text-gray-800 mt-4">{upcomingEvents.length}</p>
          <p className="text-gray-500 text-sm">Próximos eventos</p>
        </button>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming events */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-violet-500" />
              Próximos Eventos
            </h2>
            <button
              onClick={() => onNavigate('calendar')}
              className="text-sm text-teal-600 hover:text-teal-700 font-medium"
            >
              Ver todos
            </button>
          </div>
          {upcomingEvents.length > 0 ? (
            <div className="space-y-3">
              {upcomingEvents.map(event => (
                <div
                  key={event.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="bg-violet-100 text-violet-600 rounded-lg p-2 text-center min-w-[48px]">
                    <p className="text-xs font-medium">
                      {format(parseISO(event.date), 'MMM', { locale: ptBR }).toUpperCase()}
                    </p>
                    <p className="text-lg font-bold">
                      {format(parseISO(event.date), 'dd')}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{event.title}</p>
                    <p className="text-sm text-gray-500">
                      {event.time} • {event.location}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Nenhum evento agendado</p>
            </div>
          )}
        </div>

        {/* Expense chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              Gastos do Mês
            </h2>
            <button
              onClick={() => onNavigate('expenses')}
              className="text-sm text-teal-600 hover:text-teal-700 font-medium"
            >
              Ver detalhes
            </button>
          </div>
          {chartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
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
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Wallet className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Nenhum gasto registrado este mês</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent children */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Baby className="w-5 h-5 text-teal-500" />
            Crianças Recentes
          </h2>
          <button
            onClick={() => onNavigate('children')}
            className="text-sm text-teal-600 hover:text-teal-700 font-medium"
          >
            Ver todas
          </button>
        </div>
        {recentChildren.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                  <th className="pb-3 font-medium">Nome</th>
                  <th className="pb-3 font-medium hidden sm:table-cell">Responsável</th>
                  <th className="pb-3 font-medium hidden md:table-cell">Comunidade</th>
                  <th className="pb-3 font-medium">Cadastro</th>
                </tr>
              </thead>
              <tbody>
                {recentChildren.map(child => (
                  <tr key={child.id} className="border-b border-gray-50 last:border-0">
                    <td className="py-3">
                      <p className="font-medium text-gray-800">{child.name}</p>
                      <p className="text-sm text-gray-500 sm:hidden">{child.guardianName}</p>
                    </td>
                    <td className="py-3 hidden sm:table-cell text-gray-600">{child.guardianName}</td>
                    <td className="py-3 hidden md:table-cell">
                      <span className="bg-teal-100 text-teal-700 px-2 py-1 rounded-full text-sm">
                        {child.community}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500 text-sm">
                      {format(parseISO(child.createdAt), 'dd/MM/yyyy')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Baby className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>Nenhuma criança cadastrada</p>
          </div>
        )}
      </div>
    </div>
  );
}
