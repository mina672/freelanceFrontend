import { Component, OnInit } from '@angular/core';
import { Media, Profile, Toast } from '../../Models/Profile';

@Component({
  selector: 'app-profiles',
  standalone: false,
  templateUrl: './profiles.component.html',
  styleUrl: './profiles.component.css'
})
export class ProfilesComponent implements OnInit{
  profiles: Profile[] = [];
  filteredProfiles: Profile[] = [];
  paginatedProfiles: Profile[] = [];

  selectedStatus: string = 'all';
  currentPage = 1;
  profilesPerPage = 6;
  totalPages = 0;

  loading = true;

  // Modals
  showApprovalModal = false;
  showRejectionModal = false;
  showGalleryModal = false;

  selectedProfile: Profile | null = null;
  adminNotes = '';
  rejectionReason = '';

  // Gallery
  galleryImages: Media[] = [];
  currentGalleryIndex = 0;

  // Toasts
  toasts: Toast[] = [];
  toastCounter = 0;
Math: any;

  ngOnInit() {
    this.fetchProfiles();
  }

  fetchProfiles() {
    // Exemple: appel API ici
    setTimeout(() => {
      this.profiles = [
        {
          id: 1,
          name: 'Johnne Doe',
          headline: 'Fullstack Developer',
          aboutMe: 'Passionate about Angular & Node.js',
          photo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQn9zilY2Yu2hc19pDZFxgWDTUDy5DId7ITqA&s',
          banner: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxMSEhUTEhMWFhUWGBoaGBgYGR0dGBggGx8YGR8dHR0eHSggHh4mIBobIjEiJSkrLi4uGyAzODMsNygtLisBCgoKDg0OGxAQGzUlICYvLTUtLS0tMC8tLS0tLy8tLS0vLS0tLS0tLTctLy0tLS0tLS0tLS0tLS0tLS0tLS0tLf/AABEIAK8BIAMBIgACEQEDEQH/xAAbAAACAwEBAQAAAAAAAAAAAAAFBgIDBAcBAP/EAEgQAAIBAgQDBgMGAgYIBQUAAAECEQMhAAQSMQVBUQYTImFxgTKRoQcUQrHB0SPwUmKSotLhFRYzU3KCsvEXJERUwjRjZHOj/8QAGwEAAgMBAQEAAAAAAAAAAAAAAgMAAQQFBgf/xAA0EQACAQIEAwYFAwQDAAAAAAAAAQIDEQQSITETQVEFFSJhgfAUMnGRoVKx0ULB4fEGIzP/2gAMAwEAAhEDEQA/AG7u8fd3jX3WBuc4mtPZHeP6Kk47zqJGBQbKOI8M7zxIxSqPhceXJh+JfI+0YFHNrXV8tmAEqxFjuR+NTyvf59MbU7VUAdNUPSJ21qROMvGOztLMoauVYBxJ8LSrdfQ+nvjPOpdXhr1QyMbfMYcxxEVMvUpVB/EpwD5xHi9Dv74F9lM8tOqzOQF0GdyZkfmbfLrgdUzrANrWXVShnfkJPWD5zseZAAJm9FUPvF/kDf1BvtvGMTxDc4y6D+FZNHRcxxtqtUJSNySFjYi0k/X5Ya6VGABvAxzbsbn0oI+YrXdoWkg2vznrPWLT7MHCO2hqvoanMmPBsPIc2Npt6Y10q6/qerETpt7LYaqiGDpieU7YB8VyKppYeKqxgSd26+35Dyww0auo/A4/4ljAzjWUq6g9PRJhV1EyCbWEep+eGVneNy6GkrMD1+HvoZ6ZJIMM2+og3MdFNvn0wPTiCEGm40wulRy56iSeZMXPTG3PcXzFFe5agsbaqbEmOdiNzfrvhZz/ABalWXSyOjD8Ui46SBIv5WxzqslHRP6muLvq/Qw5wRqM3U7zyPTljHkq1zYzynf2/L+bW1HmdRBvEctrX54FVqhRoSD58j6YyXLYxZfOCm4YgEgEAWME8yPK++PlreLWWa5uFs7ncBRuBtfzEeWGgwA2mQNxcfL9OWCvD+H1WioKbFeRBAMXvqMH5R7YbB8kA1bVmirWrNSk6KVO2mmp8cmY+s7n8sEexHDTRq5mswa2VqnULj4qTdJJ8IIt7bTpynDE8IclCDOkspmxtYn+Rzw18CClqqqyiaLDfa6CfTG90rwc5clp75C4zSkkivhuarMpliDAbS9vCwJ+IUgJBOw2i+MuT7apl/4ZYGNidZty2Ub73jfHvHndKRRguqoQFI/CIuT6AGD1K4XBW0nxV6KCYEhSYHnpvB3Ezjjxr1GtX+x3aGFp1G5Sj+5tz/H6daqamlzqMnSjyNhABSOm554v72lo7ydKCbkEsY3AA87T12nAurnJEU8wrEwoVTYFjG9hBJjYC+BfEaNStWFFfDTyw1VJELIuJGoEkgdZ3IG+HfGVrWUxWKweGhtTV375hDjDK9fQD/CRZYsVIJJ2MbEAb/1uUYXs1xWlTzJbXamttJ1CQCSRsBLQN58OxnGrNcENZ3rVariRqKiCFHIXb8+hwFy3CaIoAsS1Ss40iytEgQQZNxJtywmVSVSWabuy6dOFKmox83YMcW44rCiqMSdA1QksNidiNJmNmO99yANz3Faq0xTLljGqGJ8JJ1hZ1eIARzO/W+DuZ4UEok0BEsDcAyxI0ox7wQPCJ8MeIbRgXW4KO/KVKqUbayt4EgOdNvCPwjfynAxegms05trYx0K8azrEIFAYeGqBIOm+4/CYiJO84MZnjRASkXLEaSWpNPeLGuOsyFNzBnY438N7NNT1Maq3kfw3aSZG6lSSPeZIPK4vifA6rP4atMqLaQzAhdI2DXvBkCbDFcwNEiziXa46lVVpMNI8YdwGOxLARovBgjriujxzMTHeKSAWIdDpuJGwBvAAm3i2jGDIZXLs3dszqSdOpXgNYEiDTkQeRAMiMMh4BlkahqZ1L6GFRyGlhYKREGwWJA+hGHOrPq/uKjCL/pQuZjPVWp1nNSi+qsDpBJI0+KKcgCIiIM3sNxj2s1czVAJpNEFnYwdyJJ1Tq8RMbxPLDV/ofLq1EAsys7BhUYDTIJiVEgbkKLW6G+DinZ1WMo8SwJZl8IF0HiBktIWxAseUWVnuxiikhaylcBu7qlpcTrR5a1isEQSfLr7YhRrkCzEQRo13AsQSBAg7GZtbnGN9fs29NkRnAczpaAAwmLS2/qduVsY6nD2SogcVNQRmcEAFWt8OmddiDAmPpg7gBNuLCmVMlCssAKihHbkSAAF2Y3J3UXFxuyXbF6haW0gKSphZO8SCbxOwiYsQcLIrVqlHxOAixNlDGSbx8UAzsD+uJ5OkRT0I6wwDE6BqBB2BJkdJAiDztglUlBWUrEdOMnqju+YzlOiF76oq6tmNlPvsPni2vmUVdZaV5Fbg+kY5BxHtG1ehTosgHdkwwYmQdhBvb1O2MeS4jUo3puyHy2PqNj7jnjovEO5mVBHUeJZrJZgCnXNjaG1KDPrHpgLU7MrS/i8MrwedItqV9rAkyDyvPqMZuE9q8y4Guos+SqAfYDH1ThprOahq6Cd+7GkzyJgX5/PCp17u7Q9YbTwsWuNM7VDWKFXmKqEEFSOcWkQYJ8+QwvvlSxJk6RHS8+n7c8OPGOHVaQZzVFRo5LDEE7nzkD5C+FanWALbjoDzFv5E9MZZyu7omRx0ZRXouzAHwqQNwQDEx6m5+Zw1dm+N5bJKAtM1a5J1Ppuo5KvT2wssCWOssOgmb8tzj2nntINgGUidQliZ6bYKnOUdQZRizsHCO0i1o1IEkwPGhPy1T9MT4tkMzWchDTVViJYyZ5wB+eFLsbn6DtpfQtQgxNOmVbyFgQd7/wCUnOEZG3eNmGQ1DcErBmJib3jDvjOUgo4O/igK3FaGZpVJDqdBPiRrCYkbQeYv+dsL2dq1HqFtes8/DtP0x0LiNPLjwBi0AlzzY/CiiLDxGIAwO4v2cVaTVPFIplmawAuYCjePPcxyG6KlWMthkaEktRCr5pAApA5w373xXlnDkhB4iZssmN525Wn1w45jhdFuGZZtC6zUqDXHiYFqlukAdfLFHZ6h93ZK6kBCWWovIr4bzz+ImP6h9lZguHqrmPguVqOS2XpCo2xLsGKkiJjlBvtaR0nG3OcN4g2olXW/rzm2k+nlYe+3gmRipmG1nvVSadTmCdS6ejDa3pgx2Tzv/lqmt3c06jKS51NYjnJPPAcWS2HrDRekhJPA84ZJNUH/AITsf+EzFuU7iYwzdguEGjVrVmfUv3apqF5s9InznwnGfMcara9x4vhAJj0EDpgr2d4qz/eCTDDK1TLQVWGp79Y6eWGJye5nyU72R9x6rTzDvLt3TAKhXxT8MxMfEZHnpHXAhOG5NITQ5MnU2qLLuLcuUXvOPaXHctCKyudIsVBgESNWxEQBt9MH8hlMtURKgpSHBJBlpEt4YAs03+fQYWsu2v5/wdlzjh4LN+LAwZCjSX7wabLSV1IGoSSp8P8Ae6R15YTgajnMVCTqYMxUsdt9Jv4otYi8egx2KhwxUy5QL4eWkOPMGGmIn288c1L6aVQj4dLx08XiB/u4Xm1sc+pPiyzib/pOvVZqQVCarXART8M8lB+gxLN180XZXZ4pLB+IRsIgAQdRG4HLng72fRndWqElRqNyxBMkbXHLpiHBK5Z8wUMag/d2Ia7qVAA+EkSOgw5LUqU7R9++ZhyuYbvAoMO3Jz10nVfYwB4hccowRfgQZdYqE6iqkyC2qZbxE9YIPTGPjWXrjM981OpAuWIJA33Ow/IYKZPiqmpABcMkECTpIJg+kEmPLEkna6M0Wm7M8ztdtJVajEuPGI0gFbiGklthf5bnGDi2ZQUwLlzTQs8neWt0YgQJjlz3xbV4jC1fD4gV0gghiFgQLSDAvf8AyDPnKtSxpvERZSRGosPzjFxi+ZUmifD3bUHU7NMT6Gx62B9sFzxCt3yhqtZlG4LG5iSd7CwP64xcGXWDRBKl76T4dcAiAT4fM35WjBjMcNqd5ThSQywYIJ1KCL+e2AnKzDjG6NuY4rTek5LlVC6WmQCzCFmCLxu14kdMGchlhlaYd6jM1VgrsWZqZAAKgAbcot1FxuqrlTTqGVYrK7RILW9jykXHtBYuJ8S7um602I71FhRBWWKT1jSIHK5Y4Fyui1HUWeL8UAzVXvGJio0DZYB0jyBjl1k74xvmRWa7pq3AUqPygAgAC0WUdMFuN50mnTU0GLlYWoCAWIAktYyJJEHlEfixV2d4PThaucRtAudRNNFF4uo8RMid48r4JJ2uim0nqYaNMyCSTyMxsPpbz640Zagk/wAQKUgkQDciPlbeMQzVTKpVqKKz6blAgLAzdV7wTsIExt1OIZjiGTPh7nN0yLQNLg/2iCJ9TyxfCkycWKMWX8QubdbYJZfIKR8Tc9iP2wtV8yNLLNzywa4Jml7nSDcKZHSZxrVmZ7mzLcQanE+gvf8Am2DdLtOEZQTMrNmBjlfzwicRealIef6j9sZ8mdVcbbkgHYwDimguI0dO4jxZXoNBu2m433kYScmwJqHVaNIM/wAyN4wPyecchixPMR+cdP8AvjImfam+pArAcmUMvuDvvhf0ClO6uxj7oF1/iHSyGSFkkASJE7W9onrjJXy9za+mSb29ovb03xkr59tFNydxe/U/z88E6GZGiqSAS9O1ubTJEbWY4ouyYT4RX7l0rIkKALsC4usE8rkktB/TDOnFUciPGCl9MgSCZnp7ftherU0qZZU71UZKdOZHMgsRaDYst77+uMPAVqJWRmbwmbA7xYEjmJ+oOAjJNaofZxaS2GfLUFFc6keGWQLEwCPSJsJtHlYjdn+IJUoV6fwN3YlBEDxqJ689zgNwPib/AHgmu4X/AGoBJG2lmAEHqAAPOMC+DmalZyGlqXimIY60MD0jA65mn73/AICzJLQ1GRl6NK5AmBPhJLN8oncWOMXDWd5gEgkwoE6iZW3KLsSTtPngkan8FU1cmIkzHzsI8sAavaKtlyqppheo31EyN9rf98FlETkla47DPtTNNWRAwiyiSywVudpmZjyxn7QcRNMEUQoG5iAWJ6jGB+JUqyrUBA0zqPQyP0H1GF7tBXqFpWSOfkedsWoK4brOzPlzZ7yKkDlG1j/Iw4fZ/UR6tdGXwnLPqBuCGelN/Qxjm2SzXj8QvvfDd9mOdZszmVM6RlKh8/8AaUdvng2tDPmuF+03CWSmi0sorJbVWo0wzkCIsJPi5mL++GfsrmCcnSBUqVDAKQyjwlhtF5uCIkSDF5xW/H6Xd1VV1NWmg8M+KAwVZO4uQJ5icL78fzIdKPekobyTLWmLz4duZthEZXsh07vWTHvPcU7mkNKHxTAIcQAJ3IMwYEwL+WOa9pODZyS9BUZaoLBUN0LSx2N7H/LBDP5xwFDmozErufhMqSA5hjciy+ZAOI5fOA0Kb1KpvrJMkMRLaZAIve89AOWJKGV5mxcJN7CInCM6sFldSJWSZ6EGBLEXnpthr7CcIC5hvEyqKcBtLFTGmQSQAN4MHz9GPhvFUrSgnWZhQPC4ibAkiYULHObQcaqeTIWxDyxQFgC26KPFIJkX0ne4xal5DJOTSu9gNxXOMlQBnZQFY+M6Fa8AQymQYIi2x3wP4lnCCVLllEiVYeHxFBBET6ke4kgG+LZunqYlzTlX8BVp1CyESY1S7NaLNvYYHZjJVs2Eem9MFrgPUJjwiYGnkBBPlbFIgJbPF2GtmYxBv+GxIEH+Y8sZg4VWVdISRuTM2Ek6oBAnlE2Iwx0ODmkQtRlZxaWXVEEWAOwA1A87zPIE6dDTGmqUA2C2HIn8Uzb2nEzLYrUS6lBKlFdGlYYkVAPhO2kAGdJ8xvabxgpQ7J5uS33khRsxA3JiIDQPnOHThOdDOwrim9okooc7kw4AgBb33g4vzKFqh7hzBIYq2oSoMPB0kbbidife7poq7TFSp2eZkAq16hqN+IFEXaV0gqxiBe/UcsRU0qbSodmVdALshCgnSdMJcypa8mJjDjngRSMMTaVHKQLxAuLXHK5wvuO4UrUZTqMjwajceHxC9l67dcHlW6BUnzMudzdg61S5DMyrSQQogi7knUYsR58sc3zGZqJVD6pcMQZ58oM7i3t5Rh24fxAKHCtoQsGI2JJ0hr7gRJ9Z2wl9oEIqPO4qHn1uLfrzwUAZ7GXiI7plNLUlOoodVm6dVnmARY9CMb8r2prqBqIeOtiREQSBBEdQT54HZhy1MLynUPIxBj1t8hjEBhgsI5yrkQfDTrzP42E/SBj7L52ioOhCJ6tOMvB8v3leAur4jHL+ZOGmhwpuSADzA/VsHFNkFeo0urSLep69BjTk6yoxaCSfI/qMMv3TTuy/MWxmzHGaNLeoGPQHV+Qj64LLYgCdYWYjef19zYe+MNTKQTqiWIIvsMa83xQVXLSRMWiw5c2wSya1M4wRZYiASxCIg2GppnCXljdtlykrAx6SvTWmD4l35czHrvsMaLk6UnwgDxWFvM29AcGcx2T7qAGo1WJnwv4P+rU30wXy3D64VjUSm2kAKCqwIjaBhLrRtoDnYHXh1YgElAIsPK3li+llKthNMcgf+ww1ZsN3Y0ogOleQsAIwNymWeROmN9uuEqtJ6st1crtcXatNkck6TyOi55naJ5C+2NPDapAEkA6SIggwYMg3BvBwwJkaiVNaBAwJIMXFjHLAz/Q3f1JapTpuRedQpt6qq2PmPlg1WXMnFa3MlLLFS1bkQVkNJ6RpIttvjOXaD3i1dLyB4EYAGBYlgQbx5XjEeKVPupFOojK1yAG1KfNZ5Y8ynavuxpliJ5gc/fGmE1ui8yki6ln6abVPFcS1MgRYwQAy7DmcZfvigmXQ6iCxKAmbCwK+HbkR6YMUeL5Wp8dNZ+R+v740rlcm19KjoSP12w3MVuKh4lTui0Kb7gMQA09SQJPocFvs4cU3zlQk+HI1228PheiT+W0Y2LwShUeaCVKhmTpjQJEQZERzxuynZqtRbMslJQK+VqZfTrHhLlTrsIPw7fXGeVaG1zbHs/EtXy/dpfu0Auxecaqa7GNT1aHpcuBuDMT9OeGDjiEZiC3hBAuLKIUrICgkGPK4mMA+zuRqZFnFUaS7U9JMhfDqmSLH4p9sHEqq9Z3VxpAOlwNUFgto2tpM9JFsJUlKpoXVo1KUP+xWNebdSQhAB1LpDDUGkCDTuAgJ6nlziMCu0nAVSmlXXU8RqkjUCAVc2+ERYgnBUnTVUMuksR4dUmp+GZnw31bX9dsY+3WYK0MoEUaXVyfF1KT0lriwHI9cPkrmSLsxUyZY52jS1uEYJIVys2JMHkbb462yU0pKw8JN2UrBLAgmfD8RIMwb3Ppy7s+ynitEmICTcW+BhsfXDzxLtAXCqqnRpXSwA8RIUGDAMSRe5gRhcrIYrsWc/Veo7s+kzcKWOnY236RzG2HPs3lUXKpV1JqgWeYBtMMNhG9uuOb98RUJZTcmx2JETbljo/ZhtWTpeG0FZveWYXEXj02HO+FpDJAztLXFLMMhOlncKsXBMCbxa5wjce7Q1qFXSh3UEzBEyw5g9Bh3+0ND94ogCSKiGB5U1Y/kccu7WPNe3JF/U/rhkIK+oqcvDoOXYTidbO1KlN9OyxA6h+kTtjpWUy1QHv1aNNOY1AqJkSDpm/Mbfpyf7J1/iVDMXS97fFO19jyx1/KVQlMtW0wE+Nd4DRcgTuVMjf6YuUUgU20SzFGP9rTBVGBIV1XeR4drkEjlhXZNbzLhgbAMB1WOs3iOWGaoUIZyW7sjxfCACC0iDEMNreYwl1c2qj8AMmJYC9ybAxyJBkXxE0WkQ4VkdTkGbRYrK6SJkncgkTY+WFTtEqrXrK+kqNJhQf6KCwseW84ZPvPdOSWNMgFiQwIIk7yT1+uE/tJmJrvLE6lWSQBefLn5ixvg4KxJu59lnypXb11FpHpptHtirNZfLkyrFr3liD9R9b+g2wJU6T5YnWGGXFBZc7TT4QbTF4F+UST9MDs7xqpqKqqKAd4k/M4wV641HSdyZgR9ZnEQg9+pxMzKJNUep8RZ/KYH7YnSQ7AASPw/zONFCnzJ/n2xooALMcz74Fg2KKOVVT4+XIfvyxuXPkDSsKvQbf5nzN8C8yx1HGqnSYqGAkEwNvywDhfcBrqMXZrNfxD1CkgHn5YM1OMatYPPl0wnZGo4YhBeL7Yk2bJvhU6SYMmONTPgwimRbbc2/wA8erXFuXnywA4fWWxLQemLKGai3TFKl0L03YZPEwG3kYoq5lTJHRsCarAmdt9v5/TE6d6ZE3vz2t6YLgOOrRcbS0Ls1nkq0glVQ0E6Sdx6Hl+XXC7VohGmAyz069Ryxqyw1U3PST9BjNlTMnmLeoO4xcY5diRi1axN01AFQP8AhJ/Jt/acG+zXCO8PiJ0CNV9/IfvgXpGqdrctj54feyXDWqmnQS0jU56Dcn8gPbCKs80siPU9mYSFGg8VPd7eSW7+owcIoTFOikx+FRt69PU4M1OA5ki1L21LP540f6R7qoMjkEXWLu5uE2knq1xJPUCDyN0OEECauYrO3Mh9C+yrED1nBxpp6f6F1sbKNpaK+yd3Jrrpa33OccXyjISlamRPJhY+nI+2FR6jZKpqp3pObrzHlPXof2x3PNcPV0NOoTUQ8niR6MAD77+eOTdruEmiz0WMgiUY8xy9wRB/zwNSm4eJGjB4unir0prfdcn5ro0WU8s7Ij00JRgCAASxnmG2vzHlBBwN7ZcHzJpZal3Zbu1IZxJprqIudyoESZ2xu+zTijEVMvF18aGQCASAwvymD7nrg/xfs4+cZQ2aJVGBZFClVIvJssmR5+mGRrZlc4mKwrw9WVPf+BY7KcAy+WfvqrtUq6As93UVFB/ojTJJ2k8uQnG/P8MypAKZjugvwiooKDyXUoNo5Ng7W7LVCjha9zsGTpsJDXHtiS8Er6dDd1G8+KY3Mm95wp5m73AvFaHP6/ZVnPgzuXeSTdY+IidibEx88NvC+AVkpU6etGamQzaWYGAxJNwAfDYAx+uPOJ9mcy3wGnDMJ8RtEW25n9MMHD8nmUcO70mKrB3GoQLG3vMdPPBXlzKbT2En7ReIaK9aLlSsCf6qiflfzxyTjL6qk89KT6wMd/7QcDy2cqK2YpstSoAPCzQdA2EeEmPmATywo8a+zWizA5Yu0DxAvewAEeHexkE9MaIyQl3tYV/s3r92uYqgwUAIPnKhfqcdXXidCmWLJqNTeHBptILHw7gkLPOfbCZwvsU1AKadfQah8SMk3SCUJBkTt6jBPLcBeqUlKdgUZNIhtUEHUXJgBZggfoFzd3oMja2ocr9qsuogURpdgqkgaWaQsHnaSZg2Hnimv90c3yyyIAbUxEtYBYNpI/LywH4j2NOkoUFzq1amkwZEMSYYXExsfLFP+qtSGVENM20kOGBKnUNxz2PoPOV5mtmFZH2cXhoJDZdkEssq15UgRB2mRB623kAbneBcOZO+XWwaAq6x4iSAVFgVYef74so9ls1TYGdYCkFSoDCbkQXK2kxyt54XeMZHMK415apo1uYVWGrUeZAMWAFvO+GKcuoLjEo47wGmhU5fWQ9MVAjeK1wdLAfEIMqelidsLyuV8x88N/EO1ddUQUlNNqQCKCARpHmQCSeuL+IcAy+ZUV6FQU9Y1sCCUknxDqpDSOYttvh8ZXEyVgfR7FZcjUvFMuQZv3Vf/BizJ9k8s7aV4pli20d1XEfNMR4RWVkS0skgjqLgEcj64kMipqSCAw2EjVAH5fvjC8XJNpo0rDxaTuEaHYJXfQvEaBeSINKsL26p5j1kdcEB9ltTnnqH9ir/AIcDKXEQSRI8P90dGFpEzHzkHdn4f2vayVKJZgBem0yLAkA3Mb8vbD6FeMv/AE0FVaMo/JqCKn2TVGM/fqH9ir+2Nh+zOsVRfvuX8At4Kn7YdsvmFdQyMGU7Efz9MT1Y6CpR5GF1JdBDo/ZdVSYz1ATb4Kn7Ygn2WOP/AF1D+xU/bD/OPYxODEHO+gjJ9mbj/wBbR/s1P8OLP/Dd/wD3lD+xU/w4dAuJd2cWqaRHK/ISf/Dd+Wcof2Kn+HEqf2e1FP8A9ZR/s1P8OHIA4iMRwTVmRTs7pCFT+zZkDj77Q8Qj4Ktv7uI5f7NiJ/8AO0DP9Sr/AIcPFSnJxqy+XAwPBiHxWcc45ws5Su1Fqi1CoU6lBAOoA7ETjpv2Z1AEzNXcqAB7Bm+tvlhM+1HKlMylT8NSnHupIP0K43fZhxsJVei5tVUR5lZt7gn5Y5jjkrnreJxezFl5Jfhq/wCw8fZO2tMxWa7s4BPW2v6lzgp267QNRo1KfcVYqIyCqNPdjUIuQZBvzAwmdluJ/wCjM3Uy1Y6aVWDTc7WkKSfMGD0KjDlx9EzVMUnYinrVnjdgskKDykxfywcE3Syrcy4qVOOOVWavB2aflZbW5roZ+yXaSvm1ANNQlMBXqlpLtA2WLE7kkxfngP8AaiwFOi/MOV9ipP8A8Rgll8vQyrs9H+GKkAoD4CRsVHI72HXCJ9pvHQ7U6IN0lm9TZR8pPuMXNNUrS3Bw8oVMcpUY2j/jXrz9AR2G4lToZ5WqtopkOGPigeEkTpBO4Ax1Cn2n4eP/AFaR07upb/8AnjhvDRqYnoPzwUCY39n9nwq0s077nL/5D2k4YvLC2iV/rr/ax11u1GRIgZxFINoSrEefg/mBi49rMhIK5tBe40Vb/wB3HHNGPtGN3dVLq/focLvWp0R2Gp2ryJmc0hn+pVt6eDGFOM8OU6hm1kgySK5O4I3WI3mRfHLNGPdGJ3VR6v36E71qdEdcPaXh+mBm0JiLpU9o8FvYYGpxnJ6VDZ1CQFm1a5BmZ7uZ/Occ00Y80Yvuul1fv0J3rU6I6lX43w9kdPvVPxAgHRVJWRuPB+eB+Wz2TSP/AD9MxNjTqwZ5kaLkb457ox5oxO66XVk70qdEdZXtLkdjnKZH/wCurb08H5zimrxzI/hz4B86dQj/AKN8cr0Y87vA91UfMLvWp0R1E8ZyP/vkmLk0qhn508ZX4tlbRxCmeuqlV+kJbHNymIlMU+yaPVl961OiOiniOTJk56kZ5d3Vjnz7vrGM1apw9gQ2ZyxBBkmjU1Xtv3eEEpiJTA91UVzYXedToj5OHOU1Za5Bll3amQQSyjmpH4flcYBZyrUfMrVWxJTT0Btb5z88H6Wcek83VgfQPuYMXmBtgseGU8woq04Vi2pksCSCJ0zYNA22MDbcecjUyu7XqehcL7FfG+Hr/tKZipz5hvKOX+eKOHZoMChEOPwm9gC0jn5W9NsW8PzYqPoL6xqlSN2F9/TnzBEYG8P40awqvpVGpyUcWBF4Vvl74TBTSafL+4yTiw5w/ijUKpKMFNtamdBsN1n4vPl6Ww9cI4vTrjwnS43QkahsZEbi+4xzapmHZKbVaba4kmPCBNrG9h05T6Yto0WDypcqSzAmSAssV0tvYcwZHtjZRxEqf06GWrQjP6nWFGJiMI/Znj4BJNSpUptE6zLUmEhusg2sDa9jhxy+ZSoJVgw3sevXHTpV41Fpv0OdVoypvX7mrUoxHv52GPABienphosrY4gTi7usVmniXJYisYuTFYTHhnEIgL2x4UM3QKD41Oqmf6w5ehFvl0xx5ajUngyro3oVIP5g47lWQ4W+0nZFM34h4Kv9MCx8mHP13xlxGHz6rc6/Z3aDw/gl8r/AEodraGZpilnVEjZwLetrqfS35Yty+bo0hFLP1FTkutTHpIt8sKHFeyedy58VFnX+lTl1+lx7gYCmlUmNDyNxpMj6YzZZLdG11KTXglZdNGvs9joOd7WUqU9yWq1SI7yoSY9J/JQBhMr5lqjFiSzMd+ZJxXlOFV6myEDq1h9bn2w0cK4ItK58T9eQ9P3w+lgqlZq+iEVO1KGEg8nil736Iq4fktCQdzc41d1jf3OPRQx6SlGMIqMdkeIxE6lao6k3qwf3ePu7wR7jH33fDbozuMgf3ePtGCH3fETl8XdA2kYO7x53eNxoYg9OMWVdox93jzRjPU4quooilyDFsaPvEPUDaQqxBnyBuOW+M/xVLNlv/H3NXwlfLmy/z9tzzu8fd3iwZimVZgwhY1HpO2LlpyJG2GxnCXyu4mUakPmTRkNPECmNxo4iaOCZSkzCaeIlMbjRxA0cCw02V8SydWvVc/CLQwsBA2HMTvO30xnyfeUoLxpi9TxeKLGQOv59cEuE8dp16h7v4gpBtEjr5DF5pB6b90dYI+BroN5jmORja23PHztylHwyR9AST1RmbI0KjeBlSoQSG873YbGQd7EQMCGyDZanVUjTri8SsTFiD4hc3jYXF8GKfCgql6aFngGGfSQL7MLMfIj3xn4ZmV0sla6iCaTciN2FwN7ysHDIT001WgMolfGuNaK9Gmq6/DDN/VJ3Hn4STyviXA6jU6bMoJYkkrPhJeTdSbbQbXMHFdbgYqqXoEzcKrEA7zAIgGTtOkm9mnA7NipSQUkYgiogaNxo1HaJAJi0xbYThyjFxtH1FttO7DNBEqEqjHWGkxa8G46xqOx3+WNnD8xUQFmZ1qIiyVmZI6D4j1BEbewfO8Oy60O/LmmwIkrM6mOuCvL4vlGC4zD5dQatxFnUXURFmuSP0wOZciZb7hzIdpq+gEKlYyNRnTAJUXtp5+R8sNHDOM06vhP8Op/u2jV1tFja9uWOcaFenrpMxaZHi+GdQIbT0sdosMXZVqneKsgnSGJEhg3jEjaYAFyLTjTDE1IvXVGeeHg1pozqkA88SGWnfHPqHayuDqZlWBBD0xoFyASQZExzjlhi7L9oXzBZajUxABEWN9xc3+QxsjioyaSM0sPKKuxh+7AYremBidQH+liGgczOHiSh0E4hp6YvYjkMZM5n6dITUdV8ibn0G59sW3bVkSvoi9UnH2YpRQzJ/wDx6n6YWcx2zU/7BNQizMbH0UXPzGM/BeNVcx967xoH3WsQgstjTEgc4M3JO++ErF08yinfUa8NPK5PoB1XFqpilHxar47SkcZ0y0JiQTEFfEw+CUwXA90Y+0YkGxKcFnBdMhox53eLQcezi84PCM5p4X+1OZanT8BgsYnmMM+AfaXhpqpqUSyXA5HkdvL9MKrzlw3l3GYelHixctgZwrLCgHJvpVWdudwST5gRtjdRXS16c985MEiQAoEkRHIc+Y9sa0HezK4DEa4BFhNiNmJtcmAD5X1VMxNXUrAJSOkh2g6iCOc9REbwcZqdVKKS2Xt/g01KDcnJ7tf6/J9QySv3qhB3TtpN4iAFJUQbgjfqMauFSU0uAHQ6WA5EfoRBHkceq4SgyqV1KIE7GSQGvc9fMziWe/hU6bI/wKF8RnWtonqRuPU8sMjNQ8S6a+/uBKk5rK+unvz0NXc4iaOI8Gd3phqm7EkWi3Kf56Y2FcaY1VJJozSoZW0zC1LEDSxsZcQK4vOVwznXZSiwrrUWfCTEAmTtEC+xx0KvmmVdZmwkxsBztPTbCZ2WDrUNpQi5AmDuJ6HDPn8wAFUj4yFA5yZM3O0A48Lim5VT2tBJQJcA43TzOsKpQrcggel+XLEuI5ak6lKgDLqkDYAkRIj5euBnZbLOKtV006QW1gi5HKPdcB+3WaLVUorsBqI6kkgfT88BGlmq5YO39gpTtC8tQ/V7PPSM5eof+A7RAt+dsQXiRDKmaXS4+EsYJno/wwJ2Nugxr7J5pvuoaqfh1AluguJ9NvbHnBON0s6aiNTsoldUGVNp8vMeeCUppu+qXMjjHS2l+Rl4tlkqqEeqFRCGBJnUAI3G3xbydifSvNcdV61CKmlVcmpcRH9Ej8SxJ+vTBelQoqHp0agB5oSGCx/VNwL/AFwj9pKEBpRVM7psetjtc+e2GU7Tdn6eouV4q6GOvkEeo5oUzSlAy1UmCZuI9DM+WN2XerMALXElSVa4jVI0kSBI3uJI9lTslWemr7hmjSDvB3IkRB6/Q4fOGcKhUWWPxNcjUC8mJEWEiPQYlTwOxIvOrmOgyvRYr4QRpbxSZMWhjE36nHtbL0alQMrLA/5Zutumw2GLs3wbWqhW0kOPC0mdMRJixECLG1rYWeNJUo1TTA0s0+JTI02UgGAdwTPKcXGal8rBcWtxhytevTDilXbUCdKq4IP/AC8uVji6txTNqQFrsZJHim11iYgzveCLYU04O2jUAQwnSRaDYgz8vljdlK9XxEV1dkUqJZr3iGAIBNzuJ22wXE00ZTp66oY349mWXSKtiD4tJDdJ2J+V8A83nFh2dtQJh21eK5/EANV9o+nQfxOgxJAclApMbAGLX6DxW8/LF4p0gAqJpuDuBddibEeWFyne2Z3GRilsrFR7RozaEJnYeGFtaOZv0gedrYN9ma1ZTnZVVVchVYRsTKRN+QG3nhU7gJVp1EX4iZHIE8sNvZrLVGGe3lsjXUC280+QEzh1NwVSLj+RVTM4STFxeOVP6A+uLBx9+dMfM/tilOzmaYStORb8QESJ/FGLKPZXONtR5T8a/wCLHfWIh+pfc4XAqdC5e0Lf7v8Avf5YtXtEedI/P/LFdPslmjvoFpkvMeukGOdzaxxNOymYidVMA7Sxg+8R53xfxVP9SK+Gq/pLF7SDnTb6YmO0qf0H+n74mOx9X/epPoxB9IBPzAxUeyGak3pwOZYgfUYtYyl+ojwtX9JaO01Po/yH74mO0tL+t8seUexlQm9UqALnRP8A84jznEk7FsQP4lS5iO65f0rObfX3xXx1Lr+5fwVXp+USHaOj/SPyP7YmO0FH+n9D+2LR2KpKsvWqEzAhAAfKCSZ/nywQynYugt4Zjy1xv5gWt7jC32lSQawFRg0cco/7wYB5YJ94Kg6wzK8wWa0m0ciYny+nQczShgRRZytgFVdQHvEAT54TstmAmfqPVpRCMyK3h0ADoN4UbXmcZ5Y3iaqO3maY4RU7rNuEqtFnrUypQwhdZYEeKANjvEwOd8B+C0FfVVYSAY2uTvf5/pywQplKQVqpKMpVXW5Z2U6wqxCog1WvdTBjcnOx3DWoCo1SmNNQhgApOje0xAMW35YCWKbd5K/l1Djh0laLMwRzEI0W/CYvtyx4UaCYsLEyIHqZt74YK+Y7pQ5XUp31CmCtrSbGPb8WPamdpUZqOndahBLodN7C4GmT67Xwb7SqcooWsBT5ti1DHYE+gn8sVOxEyCI3kbYbwlNiPCrggFdNOSd72O3qI9cQ4jm2RGUUSbRpZ1G+3hk/ofTFrtKXOP5I8BHlI5X2copSVjUdFZmsCwEj3ON+azlEus3Iko3iKgxBuPD88X94BTqsR+EgeUi+BacOFSmqbqCCethy98cBuMpZpHZV0rIK9kx4Gnct/nhc7Q0defcKbAKPoG/XBnh3Y0NrCoWm4ki0iBufqME6PY5zFIJcDZmFvr54ONoyco3d/IGTbST5eZWcuKXDnI27upb11AYE/Z9kgNTGJKSOsSJg9LjB/wD1FrKoEzcSO9MQPIGMW5bsZX1+HMimukjSKrTMWsBi0vC49fIpyV0xJ7L0GbMu94JeTMki9vPGw8KZ3q1K2rQzHShsLGJJ5DDRT7HVqUquqW3enpMXHlb5DGfPcCzgMK7lTM6gpj1Ag+W18E53k3t6ApJRsU0Pu9NSUdCRbVJcmOUyeZ2x9W4jSOrL06hk+JagcTLPOkauY2jY3GBvEcrmqTd3pDBp/BIiBM6esAYuoZXMQr6BJALfw7yJPPlOBaW7ZafJB3L9oKdQq4cilUAVNQj+ISwiN/Fp9LeeMwAr9yasGqNWoCwUmLESSJgH2wFyXD8zSgd2HAUwIJgGbG49Zxt4fkK6ZoVaqlUYNa2gHSNgDYW88DKEbPKwozd1cYlpKQQeR5YSRQKZrMMqsfGy2i4OgjfzOHE51lqBFXVqaGIBOkAMZPS8D3xh4nkEqMGCw+7aZE8gSBubc8Kpyyp35jJ2k9OQE1VA1otIPhG09bGbYlToTa8kn9dzi7NUCshadQwLkBjJ+WNoyxgBUYTu2lmi0i22KbZED6OXHMJY3Ek+kThs7E0yale9jlqm3/FTwv1KB7xwKbbAghDB3ttg12ANX71XDU3VPu1SCVIHxUuvv8sMo3c0BUsosL0+Hqng0uyzqUOxa4v52mDc4qp5KtoCrTSkwPxC6+4IEjfblFxvhgREjn18/XF/eAbA+WNNzPZgXhnDKxbVVrK6wLKsII9XPQ85uOmDNDKIlguqTJMnfy8t8e6PM49Kj1xdy7GlEWB4QB0tb88UOGvEL0IH57DAXM9q8vTZl72WUkEAEkEbiYj64Vu2failVy+mhWIqa1JAJVohp2tG2xwapydtAHJLmdAqVGAvyvBIxzVftILLp7iivPTJMc7DwxhKfilcEkVnE7kMQT6kXx5U7MZuoNaUCRHVRI6iWv7YfGnCHzfkU5SlsPFHt+y7ohnfwG/rDH64JUvtET8dNR5hyv8A1LhB4O1XJq618l3gYgy6G0CLEqRi7N8YydQWoNRablPEPlrSPbB+Bv5fUrxJfMdApdt6JHhUz1hXj3Dj8sKHafP06mYSshJIgEFSvw7G8zy2nbzxn4fRQKXQkqxkG4MdLkneeeNQIO95+ltr8/3wyNKC1SAdSWzLKuYoZzOaWcLSVQXao2k1D5c9oAFgI5Fjh6p5unUAZXUlbEruAeRkQN/iIn645dxQBSukQWN4t+Xrhq+z3LMadUgXFQCedgDzB6/XGetBJbjqcm3sOOVzVTWqhRoII1jSCDPQG4j3xDO0akAkGodXw9Im2zTy+t8XrA3Vg8fESxW/lMfljZRqoFB1MSR0FvrP1xmuOsBhUZ4MaItBVrdZ+GfLGrIlAgSNZBIDkl5B28TX5xY8saXzdBiwZyoi4YMo6XZlFvKcerwhSoWmIVNirQOtjJBHUEdb4u7Ksjkr5maUAQXO2NPCQYIYCRzkKPU+d9ovzONnEuEIlF6igllUlZPM7bEc8AuGaKp01F1LKhpJMsDYC+xgyee2M0Kae45zaHrKVadFFQI7l5ZmBMqDeWaQPlfF+VdLgvVK8gQbD1I1T6nAjO9oaeWpEqLgchAJ2AHQDHn+sBTK99UUazeNwPlh1hY1ZXNU4OkFVHNh+98RrZ6it2qben7Y5NmO1NfMl3/CIhZjA3M5+qwJqH25YLK72Bujt9DM02WQQR7TjHnu1NKk2kuB68sc94Vnoy5l2B8vywE4hmqlciY2xERnaxxQGnrXxWkWgHFGS4y9VZ7srBj/ALYVez2dNCgmppteb4JDjTO0UjbnaMVclhkzGeVFuR/zHA3N8eqIupaQZeqtt7YB8Y4S1RC2sk/lhHqZqvlHMuSDym3yxL3LsjpH+vVKQthIuTyx7ku2FKoSEYFhy6/PHLc3nj+Omsm8jGrhvFDSYFKIMjeRia2JodfyfEHqDVAX1ucTq5/u/iqKPbCEvaZ+7PJvLAXiOdqgzq1W2OBTLsjpjdoU2BBPpjZks2xTMMu/3eoR6+GMcQftO6uLQRvh6+zrtG+ZrZhDsMrVP96kP1w9RktWLbXIJcP7TVQ4StTBBMakBER1nf2w20MyjgFTOAHcITcKT1I/y88aEIHlPSx+eM7kNinzDevH2qcAq+aqU1lSCBc6pnfG3I8VR1B6iQY3ExO3XF3LsLPGuwIrO7pWKl2LMGUMLmTEEfri7gnYell21l2qHSVIZV0EGJ8ME8uuG3WCJ5HbHgwziSatcDIr3sCsvwHLIxK5ekD1CCfyt7Y3tl15/li8LOJ93gH5lmE5YDYxgdm+EUanx0qb+qA/WMHTRnHvdYtWRTuzltbs7mkUL3Mj/wC2QQPIDePbGDNBqfxoyx/SDD/qH5Y7F3WK6lGbG/ljRHEvmhLorkccyeRq5usO6WQti34F53P6Y6T2Z7P/AHamVL6yzajaBNhYbxbBdcsqiFUAdAIH0xoprhVWo5jIRUSSKRj51B3Cn+euJRG2PjhQwy18lTYRp+RI+oOKsrklpT3bOk7wxM+oM/yMbDiIN8WQ/9k=',
          submissionDate: '2025-08-20',
          approvalStatus: 'PENDING',
          location: 'Paris, France',
          categories: ['Web', 'Software'],
          languages: ['English', 'French'],
          skills: ['Angular', 'TypeScript', 'Node.js'],
          medias: [{ path: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRo4lDwRciKBw5DUI5Dc3Wg-k71TnV-lRxwalMuQuaKXx2oFsUlNSWrKBJtaOilrWkkLs&usqp=CAU', description: 'Project 3' },
            { path: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJ19SFkZ3lqJwRCAyOIydiKIuhwnImQaxJaUwS_eAshob1Q25mIy2IXIWO6CBw19E9v6M&usqp=CAU', description: 'Project 2' },
            { path: 'https://www.cci-paris-idf.fr/sites/default/files/2021-04/tourisme2-responsive.jpg', description: 'Project 1' }
        ],
      },
        {
          id: 2,
          name: 'Jane Smith',
          headline: 'UX Designer',
          aboutMe: 'Designing user-friendly apps',
          photo: 'https://png.pngtree.com/png-vector/20231019/ourmid/pngtree-user-profile-avatar-png-image_10211467.png',
          banner: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoWtYRJ2zJySeESAVDU2BayemUj_xHZfnk2Q&s',
          submissionDate: '2025-08-15',
          approvalStatus: 'APPROVED',
          approvalDate: '2025-08-22',
          location: 'Lyon, France',
          categories: ['Design'],
          languages: ['English'],
          skills: ['Figma', 'UI/UX'],
          medias: [{ path: 'https://www.tourmag.com/photo/art/default/52370773-39954633.jpg?v=1608133979', description: 'Project 1' }]
        }
      ];

      this.loading = false;
      this.applyFilters();
    }, 1000);
  }

  applyFilters() {
    this.filteredProfiles = this.selectedStatus === 'all'
      ? this.profiles
      : this.profiles.filter(p => p.approvalStatus === this.selectedStatus);
    this.totalPages = Math.ceil(this.filteredProfiles.length / this.profilesPerPage);
    this.goToPage(1);
  }

  clearFilters() {
    this.selectedStatus = 'all';
    this.applyFilters();
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.profilesPerPage;
    const end = start + this.profilesPerPage;
    this.paginatedProfiles = this.filteredProfiles.slice(start, end);
  }

  getPageNumbers(): number[] {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

  trackByProfileId(index: number, profile: Profile) {
    return profile.id;
  }

  formatDate(date: string | undefined): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  }

  getStatusBadgeClass(status: string) {
    return {
      pending: status === 'PENDING',
      approved: status === 'APPROVED',
      rejected: status === 'REJECTED'
    };
  }

  // Helpers
  getProfileLocation(profile: Profile) {
    return profile.location || 'Unknown';
  }

  getProfileCategories(profile: Profile) {
    return profile.categories || [];
  }

  getProfileLanguages(profile: Profile) {
    return profile.languages || [];
  }

  getLanguageFlag(language: string) {
    switch (language.toLowerCase()) {
      case 'english': return '🇬🇧';
      case 'french': return '🇫🇷';
      default: return '🌐';
    }
  }

  getProfileSkills(profile: Profile) {
    return profile.skills || [];
  }

  // Gallery
  openGallery(profile: Profile, index: number) {
    this.selectedProfile = profile;
    this.galleryImages = profile.medias || [];
    this.currentGalleryIndex = index;
    this.showGalleryModal = true;
  }

  openGalleryWithImage(profile: Profile, image: string) {
    this.selectedProfile = profile;
    this.galleryImages = [{ path: image }];
    this.currentGalleryIndex = 0;
    this.showGalleryModal = true;
  }

  closeGallery() {
    this.showGalleryModal = false;
  }

  prevGalleryImage() {
    if (this.galleryImages.length) {
      this.currentGalleryIndex =
        (this.currentGalleryIndex - 1 + this.galleryImages.length) % this.galleryImages.length;
    }
  }

  nextGalleryImage() {
    if (this.galleryImages.length) {
      this.currentGalleryIndex =
        (this.currentGalleryIndex + 1) % this.galleryImages.length;
    }
  }

  // Modals
  openApprovalModal(profile: Profile) {
    this.selectedProfile = profile;
    this.adminNotes = '';
    this.showApprovalModal = true;
  }

  openRejectionModal(profile: Profile) {
    this.selectedProfile = profile;
    this.rejectionReason = '';
    this.adminNotes = '';
    this.showRejectionModal = true;
  }

  closeModals() {
    this.showApprovalModal = false;
    this.showRejectionModal = false;
  }

  approveProfile() {
    if (this.selectedProfile) {
      this.selectedProfile.approvalStatus = 'APPROVED';
      this.selectedProfile.approvalDate = new Date().toISOString();
      this.selectedProfile.adminNotes = this.adminNotes;
      this.showApprovalModal = false;
      this.showToast('Application approved successfully!', 'success');
      this.applyFilters();
    }
  }

  rejectProfile() {
    if (this.selectedProfile && this.rejectionReason.trim()) {
      this.selectedProfile.approvalStatus = 'REJECTED';
      this.selectedProfile.rejectionReason = this.rejectionReason;
      this.selectedProfile.adminNotes = this.adminNotes;
      this.showRejectionModal = false;
      this.showToast('Application rejected.', 'error');
      this.applyFilters();
    }
  }

  // Toasts
  showToast(message: string, type: 'success' | 'error' | 'info' | 'warning') {
    const id = ++this.toastCounter;
    const toast: Toast = { id, message, type, show: true };
    this.toasts.push(toast);

    setTimeout(() => this.removeToast(id), 4000);
  }

  removeToast(id: number) {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }
}
