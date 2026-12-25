import { useState } from "react";
import { Plus, Pencil, Trash2, Lock } from "lucide-react";
import { useApp } from "../context/useApp";
import PlanEditor from "../components/PlanEditor";
import ConfirmModal from "../components/ConfirmModal";
import { isPrescribed } from "../lib/planUtils";
import NavHeader from "../components/ui/NavHeader";
import "./PlanSettings.css";

export default function PlanSettings({ onBack, initialPlanId = null }) {
  const {
    t,
    lang,
    plans,
    savePlan,
    deletePlan,
    activePlanId,
    setActivePlan,
    workouts,
    saveWorkout,
  } = useApp();
  const [view, setView] = useState(initialPlanId ? "editPlan" : "main"); // 'main' | 'editPlan'
  const [editingPlan, setEditingPlan] = useState(
    () => plans.find((p) => p.id === initialPlanId) ?? null,
  );
  const [pendingDelete, setPendingDelete] = useState(null);

  if (view === "editPlan") {
    return (
      <PlanEditor
        plan={editingPlan}
        workouts={workouts}
        onSave={savePlan}
        saveWorkout={saveWorkout}
        onBack={() => (initialPlanId ? onBack() : setView("main"))}
        lang={lang}
        t={t}
      />
    );
  }

  return (
    <div className="flex flex-col h-full canvas-bg">
      <div
        className="flex-1 overflow-y-auto pb-6 flex flex-col gap-3 scrollbar-hide page-pad"
      >
        <NavHeader
          title={t.settingsTitle}
          onBack={onBack}
          backLabel={t.back}
        />
        {plans.map((plan) => (
          <div key={plan.id} className="card flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-body">
                  {plan.name}
                </p>
                <p className="text-xs mt-1 text-muted">
                  {plan.days?.length ?? 0} {t.days}
                  {isPrescribed(plan) && <> · {t.prescribedBadge}</>}
                </p>
              </div>
              {activePlanId === plan.id && (
                <span
                  className="text-xs px-2.5 py-1 rounded-lg font-medium shrink-0 ps-active"
                >
                  {t.activePlan}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              {activePlanId === plan.id ? (
                <button
                  className="btn btn-ghost text-xs py-1.5 px-2.5"
                  onClick={() => setActivePlan(null)}
                >
                  {t.unsetActive}
                </button>
              ) : (
                <button
                  className="btn btn-ghost text-xs py-1.5 px-2.5"
                  onClick={() => setActivePlan(plan.id)}
                >
                  {t.setActive}
                </button>
              )}
              <div className="flex items-center gap-2">
                {isPrescribed(plan) ? (
                  <Lock className="text-muted" size={14} aria-label={t.prescribedLocked} />
                ) : (
                  <>
                    <button
                      className="btn btn-ghost p-1.5"
                      onClick={() => {
                        setEditingPlan(plan);
                        setView("editPlan");
                      }}
                      aria-label={t.edit}
                    >
                      <Pencil className="text-muted" size={14} />
                    </button>
                    <button className="btn btn-ghost p-1.5" onClick={() => setPendingDelete(plan)} aria-label={t.delete}>
                      <Trash2 className="text-muted" size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        <button
          className="btn btn-ghost w-full py-3.5 text-sm flex items-center justify-center gap-2"
          onClick={() => {
            setEditingPlan(null);
            setView("editPlan");
          }}
        >
          <Plus size={14} /> {t.newPlan}
        </button>
      </div>

      {pendingDelete && (
        <ConfirmModal
          title={t.deletePlanTitle.replace("{name}", pendingDelete.name)}
          message={t.cannotUndo}
          cancelLabel={t.cancel}
          confirmLabel={t.delete}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            deletePlan(pendingDelete.id);
            setPendingDelete(null);
          }}
        />
      )}
    </div>
  );
}
