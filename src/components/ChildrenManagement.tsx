import { useState } from 'react';
import { 
  Baby, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  Save,
  User,
  Phone,
  MapPin,
  Building,
  Heart,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Child } from '../types';
import { parseISO, differenceInYears, differenceInMonths } from 'date-fns';

interface ChildrenManagementProps {
  children: Child[];
  setChildren: (children: Child[]) => void;
  canEdit: boolean;
}

export function ChildrenManagement({ children, setChildren, canEdit }: ChildrenManagementProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [formData, setFormData] = useState({
    name: '',
    birthDate: '',
    guardianName: '',
    phone: '',
    address: '',
    community: '',
    healthNotes: '',
  });

  const filteredChildren = children.filter(child => {
    const matchesSearch = child.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      child.guardianName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const totalPages = Math.ceil(filteredChildren.length / itemsPerPage);
  const paginatedChildren = filteredChildren.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const calculateAge = (birthDate: string) => {
    const birth = parseISO(birthDate);
    const years = differenceInYears(new Date(), birth);
    if (years < 1) {
      const months = differenceInMonths(new Date(), birth);
      return `${months} ${months === 1 ? 'mês' : 'meses'}`;
    }
    return `${years} ${years === 1 ? 'ano' : 'anos'}`;
  };

  const resetForm = () => {
    setFormData({
      name: '',
      birthDate: '',
      guardianName: '',
      phone: '',
      address: '',
      community: '',
      healthNotes: '',
    });
    setEditingChild(null);
    setShowForm(false);
  };

  const handleEdit = (child: Child) => {
    setEditingChild(child);
    setFormData({
      name: child.name,
      birthDate: child.birthDate,
      guardianName: child.guardianName,
      phone: child.phone,
      address: child.address,
      community: child.community,
      healthNotes: child.healthNotes || '',
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este cadastro?')) {
      setChildren(children.filter(c => c.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingChild) {
      setChildren(children.map(c => 
        c.id === editingChild.id 
          ? { ...c, ...formData }
          : c
      ));
    } else {
      const newChild: Child = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString(),
      };
      setChildren([...children, newChild]);
    }
    resetForm();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Baby className="w-7 h-7 text-teal-500" />
            Cadastro de Crianças
          </h1>
          <p className="text-gray-500 mt-1">
            {children.length} {children.length === 1 ? 'criança cadastrada' : 'crianças cadastradas'}
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white px-4 py-2.5 rounded-lg font-medium hover:from-teal-600 hover:to-emerald-700 transition-all shadow-lg shadow-teal-200"
          >
            <Plus className="w-5 h-5" />
            Nova Criança
          </button>
        )}
      </div>

      {/* Search and filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Buscar por nome ou responsável..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 bg-teal-50 rounded-lg border border-teal-200">
            <Building className="w-4 h-4 text-teal-600" />
            <span className="text-teal-700 font-medium">Comunidade São José</span>
          </div>
        </div>
      </div>

      {/* Children list */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {paginatedChildren.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr className="text-left text-sm text-gray-600">
                    <th className="px-4 py-3 font-medium">Criança</th>
                    <th className="px-4 py-3 font-medium hidden md:table-cell">Responsável</th>
                    <th className="px-4 py-3 font-medium hidden lg:table-cell">Contato</th>
                    <th className="px-4 py-3 font-medium hidden sm:table-cell">Comunidade</th>
                    <th className="px-4 py-3 font-medium">Idade</th>
                    {canEdit && <th className="px-4 py-3 font-medium text-right">Ações</th>}
                  </tr>
                </thead>
                <tbody>
                  {paginatedChildren.map(child => (
                    <tr key={child.id} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="bg-teal-100 p-2 rounded-full">
                            <Baby className="w-5 h-5 text-teal-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{child.name}</p>
                            <p className="text-sm text-gray-500 md:hidden">{child.guardianName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-gray-600">
                        {child.guardianName}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-gray-600">
                        {child.phone}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="bg-teal-100 text-teal-700 px-2 py-1 rounded-full text-sm">
                          {child.community}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {calculateAge(child.birthDate)}
                      </td>
                      {canEdit && (
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEdit(child)}
                              className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(child.id)}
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  Mostrando {((currentPage - 1) * itemsPerPage) + 1} a {Math.min(currentPage * itemsPerPage, filteredChildren.length)} de {filteredChildren.length}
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
            <Baby className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">Nenhuma criança encontrada</p>
            <p className="text-sm mt-1">
              {searchTerm 
                ? 'Tente ajustar os filtros de busca'
                : 'Clique em "Nova Criança" para adicionar'}
            </p>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                {editingChild ? 'Editar Criança' : 'Nova Criança'}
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
                  <span className="flex items-center gap-2">
                    <Baby className="w-4 h-4" />
                    Nome Completo da Criança *
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Nome da criança"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data de Nascimento *
                </label>
                <input
                  type="date"
                  required
                  value={formData.birthDate}
                  onChange={e => setFormData({ ...formData, birthDate: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Nome do Responsável *
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.guardianName}
                  onChange={e => setFormData({ ...formData, guardianName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Nome do pai, mãe ou responsável"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Telefone *
                  </span>
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Endereço *
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Rua, número, bairro"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    Comunidade/Unidade *
                  </span>
                </label>
                <select
                  required
                  value={formData.community}
                  onChange={e => setFormData({ ...formData, community: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="">Selecione a comunidade</option>
                  <option value="São José">São José</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    Observações de Saúde (opcional)
                  </span>
                </label>
                <textarea
                  value={formData.healthNotes}
                  onChange={e => setFormData({ ...formData, healthNotes: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                  rows={3}
                  placeholder="Alergias, condições de saúde, medicamentos..."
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
                  {editingChild ? 'Salvar' : 'Cadastrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
