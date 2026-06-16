import { Module } from '@nestjs/common'
import { AccountType } from '@yikart/common'
import { config } from '../../../config'
import { ShortLinkModule } from '../../short-link/short-link.module'
import { BilibiliModule } from '../platforms/bilibili/bilibili.module'
import { ChannelSharedModule } from '../platforms/channel-shared.module'
import { DouyinModule } from '../platforms/douyin/douyin.module'
import { GoogleBusinessModule } from '../platforms/google-business/google-business.module'
import { KwaiModule } from '../platforms/kwai/kwai.module'
import { MetaModule } from '../platforms/meta/meta.module'
import { PinterestModule } from '../platforms/pinterest/pinterest.module'
import { TiktokModule } from '../platforms/tiktok/tiktok.module'
import { TwitterModule } from '../platforms/twitter/twitter.module'
import { WxPlatModule } from '../platforms/wx-plat/wx-plat.module'
import { YoutubeModule } from '../platforms/youtube/youtube.module'
import { FinalizePublishPostConsumer } from './consumers/finalize-publish.consumer'
import { ImmediatePublishPostConsumer } from './consumers/immediate-publish.consumer'
import { UpdatePublishedPostConsumer } from './consumers/update-published-post.consumer'
import { CredentialInvalidationService } from './credential-invalidation.service'
import { PublishingErrorHandler } from './error-handler.service'
import { MediaStagingService } from './media-staging.service'
import { BilibiliPubService } from './providers/bilibili.service'
import { DouyinPubService } from './providers/douyin.service'
import { FacebookPublishService } from './providers/facebook.service'
import { GoogleBusinessPubService } from './providers/google-business.service'
import { InstagramPublishService } from './providers/instgram.service'
import { kwaiPubService } from './providers/kwai.service'
import { LinkedinPublishService } from './providers/linkedin.service'
import { PinterestPubService } from './providers/pinterest.service'
import { ThreadsPublishService } from './providers/threads.service'
import { TiktokPubService } from './providers/tiktok.service'
import { TwitterPubService } from './providers/twitter.service'
import { WxGzhPubService } from './providers/wx-gzh.service'
import { YoutubePubService } from './providers/youtube.service'
import { PublishingService } from './publishing.service'
import { EnqueuePublishingTaskScheduler } from './scheduler/enqueue-publishing-task.scheduler'
import { PublishingStatusWatchdogScheduler } from './scheduler/publishing-status-watchdog.scheduler'

const enabledPlatforms = config.channel.enabledPlatforms || []

function isEnabled(platform: string): boolean {
  return enabledPlatforms.includes(platform)
}

@Module({
  imports: [
    ChannelSharedModule,
    ShortLinkModule,
    ...(isEnabled('bilibili') ? [BilibiliModule] : []),
    ...(isEnabled('kwai') ? [KwaiModule] : []),
    ...(isEnabled('youtube') ? [YoutubeModule] : []),
    ...(isEnabled('facebook') || isEnabled('instagram') || isEnabled('threads') || isEnabled('linkedin') ? [MetaModule] : []),
    ...(isEnabled('pinterest') ? [PinterestModule] : []),
    ...(isEnabled('tiktok') ? [TiktokModule] : []),
    ...(isEnabled('twitter') ? [TwitterModule] : []),
    ...(isEnabled('wxPlat') ? [WxPlatModule] : []),
    ...(isEnabled('douyin') ? [DouyinModule] : []),
    ...(isEnabled('googleBusiness') ? [GoogleBusinessModule] : []),
  ],
  providers: [
    CredentialInvalidationService,
    PublishingErrorHandler,
    MediaStagingService,
    PublishingService,
    ImmediatePublishPostConsumer,
    FinalizePublishPostConsumer,
    UpdatePublishedPostConsumer,
    ...(isEnabled('bilibili') ? [BilibiliPubService] : []),
    ...(isEnabled('kwai') ? [kwaiPubService] : []),
    ...(isEnabled('youtube') ? [YoutubePubService] : []),
    ...(isEnabled('facebook') ? [FacebookPublishService] : []),
    ...(isEnabled('instagram') ? [InstagramPublishService] : []),
    ...(isEnabled('threads') ? [ThreadsPublishService] : []),
    ...(isEnabled('tiktok') ? [TiktokPubService] : []),
    ...(isEnabled('twitter') ? [TwitterPubService] : []),
    ...(isEnabled('pinterest') ? [PinterestPubService] : []),
    ...(isEnabled('linkedin') ? [LinkedinPublishService] : []),
    ...(isEnabled('douyin') ? [DouyinPubService] : []),
    ...(isEnabled('googleBusiness') ? [GoogleBusinessPubService] : []),
    ...(isEnabled('wxPlat') ? [WxGzhPubService] : []),
    EnqueuePublishingTaskScheduler,
    PublishingStatusWatchdogScheduler,
    {
      provide: 'PUBLISHING_PROVIDERS',
      useFactory: (
        bilibili?: BilibiliPubService,
        kwai?: kwaiPubService,
        youtube?: YoutubePubService,
        facebook?: FacebookPublishService,
        instagram?: InstagramPublishService,
        threads?: ThreadsPublishService,
        tiktok?: TiktokPubService,
        twitter?: TwitterPubService,
        pinterest?: PinterestPubService,
        linkedin?: LinkedinPublishService,
        douyin?: DouyinPubService,
        googleBusiness?: GoogleBusinessPubService,
        wxGzh?: WxGzhPubService,
      ) => {
        const providers: Record<string, any> = {}
        if (isEnabled('bilibili') && bilibili) providers[AccountType.BILIBILI] = bilibili
        if (isEnabled('kwai') && kwai) providers[AccountType.KWAI] = kwai
        if (isEnabled('youtube') && youtube) providers[AccountType.YOUTUBE] = youtube
        if (isEnabled('facebook') && facebook) providers[AccountType.FACEBOOK] = facebook
        if (isEnabled('instagram') && instagram) providers[AccountType.INSTAGRAM] = instagram
        if (isEnabled('threads') && threads) providers[AccountType.THREADS] = threads
        if (isEnabled('tiktok') && tiktok) providers[AccountType.TIKTOK] = tiktok
        if (isEnabled('twitter') && twitter) providers[AccountType.TWITTER] = twitter
        if (isEnabled('pinterest') && pinterest) providers[AccountType.PINTEREST] = pinterest
        if (isEnabled('linkedin') && linkedin) providers[AccountType.LINKEDIN] = linkedin
        if (isEnabled('douyin') && douyin) providers[AccountType.Douyin] = douyin
        if (isEnabled('googleBusiness') && googleBusiness) providers[AccountType.GOOGLE_BUSINESS] = googleBusiness
        if (isEnabled('wxPlat') && wxGzh) providers[AccountType.WxGzh] = wxGzh
        return providers
      },
      inject: [
        BilibiliPubService,
        kwaiPubService,
        YoutubePubService,
        FacebookPublishService,
        InstagramPublishService,
        ThreadsPublishService,
        TiktokPubService,
        TwitterPubService,
        PinterestPubService,
        LinkedinPublishService,
        DouyinPubService,
        GoogleBusinessPubService,
        WxGzhPubService,
      ],
    },
  ],
  controllers: [],
  exports: [PublishingService, DouyinPubService],
})
export class PublishModule {}
