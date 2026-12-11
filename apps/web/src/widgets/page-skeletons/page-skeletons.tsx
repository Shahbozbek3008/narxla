import { Skeleton } from '@e-master/ui';

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

function HeadingSkeleton() {
  return (
    <>
      <Skeleton className="h-8 w-[min(320px,70%)]" />
      <Skeleton className="mt-3 h-4 w-[min(460px,90%)]" />
    </>
  );
}

function FiltersSkeleton({ count }: { count: number }) {
  return (
    <div className="mt-5 flex gap-2">
      {range(count).map((index) => (
        <Skeleton key={index} className="h-[42px] flex-1 rounded-[10px] md:max-w-[240px] md:first:max-w-none" />
      ))}
    </div>
  );
}

function MasterCardSkeleton() {
  return (
    <div className="rounded-xl border border-line bg-s1 p-4">
      <div className="flex items-start gap-3.5">
        <Skeleton className="size-[76px] rounded-[10px]" />
        <div className="flex-1 pt-1">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="mt-2 h-3 w-2/5" />
          <Skeleton className="mt-2.5 h-3 w-1/2" />
        </div>
        <Skeleton className="size-11 rounded-full" />
      </div>
      <div className="mt-3 mb-3.5 flex gap-1.5">
        <Skeleton className="h-[22px] w-20 rounded-[5px]" />
        <Skeleton className="h-[22px] w-24 rounded-[5px]" />
      </div>
      <div className="flex flex-col gap-2.5 border-t border-line pt-3">
        {range(3).map((index) => (
          <div key={index} className="flex justify-between gap-6">
            <Skeleton className="h-3 flex-1" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}

function JobCardSkeleton() {
  return (
    <div className="rounded-xl border border-line bg-s1 p-2">
      <Skeleton className="aspect-[2/1] rounded-lg" />
      <div className="flex flex-col gap-2.5 px-1.5 pt-3.5 pb-1">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="mt-3 h-4 w-1/3" />
      </div>
    </div>
  );
}

export function MastersSkeleton() {
  return (
    <div aria-busy>
      <HeadingSkeleton />
      <FiltersSkeleton count={3} />
      <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-3 md:gap-4">
        {range(6).map((index) => (
          <MasterCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export function JobsSkeleton() {
  return (
    <div aria-busy>
      <HeadingSkeleton />
      <div className="mt-3 flex items-center gap-2 overflow-hidden py-2.5">
        {range(6).map((index) => (
          <Skeleton key={index} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
        <Skeleton className="ml-auto hidden h-9 w-[240px] shrink-0 rounded-full md:block" />
      </div>
      <div className="mt-5 grid items-start gap-5 md:grid-cols-2 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="@container">
          <div className="grid gap-4 @[34rem]:grid-cols-2">
            {range(4).map((index) => (
              <JobCardSkeleton key={index} />
            ))}
          </div>
        </div>
        <Skeleton className="hidden h-[clamp(400px,calc(100dvh-220px),580px)] rounded-xl md:block" />
      </div>
    </div>
  );
}

export function DetailSkeleton({ avatar = false }: { avatar?: boolean }) {
  return (
    <div aria-busy>
      <Skeleton className="h-4 w-24" />
      <div className="mt-4 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex items-center gap-4">
            {avatar && <Skeleton className="size-14 shrink-0 rounded-full md:size-[72px]" />}
            <div className="flex-1">
              <Skeleton className="h-7 w-3/4" />
              <Skeleton className="mt-3 h-4 w-1/3" />
            </div>
          </div>
          <Skeleton className="aspect-[16/9] w-full rounded-xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
        <Skeleton className="h-[220px] rounded-xl" />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div aria-busy className="mx-auto max-w-[720px]">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-3 h-4 w-64" />
      <Skeleton className="mt-6 h-[72px] rounded-xl" />
      <Skeleton className="mt-4 h-[260px] rounded-xl" />
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div aria-busy className="mx-auto max-w-[720px]">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-3 h-4 w-72" />
      {range(3).map((index) => (
        <Skeleton key={index} className="mt-4 h-[180px] rounded-xl first-of-type:mt-6" />
      ))}
    </div>
  );
}
