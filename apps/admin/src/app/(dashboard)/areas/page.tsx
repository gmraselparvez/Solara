import { listAreasForEdit } from "@salora/cms/mutations";
import { requireEditor } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { AreaRow } from "./area-row";

export default async function AreasPage() {
  const { db } = await requireEditor();
  const areas = await listAreasForEdit(db);
  return (
    <>
      <PageHeader title="Delivery areas" description="Areas customers can pick at checkout, grouped by delivery route." />
      <div className="space-y-2">
        {areas.map((a) => (
          <AreaRow key={a.id} id={a.id} initial={{ name: a.name, route: a.route, position: a.position, is_active: a.is_active }} />
        ))}
        <AreaRow id={null} initial={{ name: "", route: "", position: areas.length, is_active: true }} />
      </div>
    </>
  );
}
